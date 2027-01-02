"""Opt-in POSIX workspace admission and report-only inventory. No cleanup operation.

Adapted from the two installed workspace guards; see automation/workspace-guard.md.
"""
import argparse
import fcntl
import hashlib
import json
import os
from pathlib import Path
import select
import resource
import stat
import signal
import subprocess
import sys
import tempfile
import time
import uuid

RESERVE = 5 * 1024**3
INODE_RESERVE = 10000


def require(ok, message):
    if not ok:
        raise ValueError(message)


def digest(path):
    h = hashlib.sha256()
    with Path(path).open('rb') as stream:
        for block in iter(lambda: stream.read(1024**2), b''):
            h.update(block)
    return h.hexdigest()


def fingerprint(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, separators=(',', ':')).encode()).hexdigest()


def integer(value):
    require(type(value) is int and value >= 0, 'Expected nonnegative integer')
    return value


def directory(value):
    p = Path(value)
    require(p.is_absolute() and p.resolve() == p and p.is_dir(), 'Expected existing absolute, unlinked directory')
    return p


def config(path):
    d = json.loads(path.read_text())
    require(set(d) == {'schema_version', 'lane', 'job', 'phase', 'workspace', 'control',
                       'scratch', 'lock', 'minimum_peak_bytes', 'inode_floor', 'forecast'}, 'Invalid config fields')
    require(type(d['schema_version']) is int and d['schema_version'] == 1, 'Unsupported schema')
    for key in ('lane', 'job', 'phase'):
        require(isinstance(d[key], str) and bool(d[key].strip()), 'Missing identity')
    root, control, scratch = (directory(d[k]) for k in ('workspace', 'control', 'scratch'))
    for p in (control, scratch):
        require(root in p.parents and p.stat().st_dev == root.stat().st_dev, 'Paths must share workspace filesystem')
    require(control != scratch and scratch not in control.parents, 'Control must remain outside scratch')
    lock = Path(d['lock'])
    directory(str(lock.parent))
    require(lock.resolve() == lock and root in lock.parents and scratch not in lock.parents,
            'Lock must remain outside scratch in workspace')
    require(integer(d['minimum_peak_bytes']) > 0 and integer(d['inode_floor']) >= INODE_RESERVE,
            'Explicit phase minimum and inode floor required')
    f = d['forecast']
    require(set(f) == {'peak_bytes', 'peak_inodes', 'retained_bytes', 'contingency_bytes'}, 'Invalid forecast')
    for value in f.values():
        integer(value)
    return d


def capacity(d, stat=os.statvfs):
    fs = stat(d['workspace']); f = d['forecast']
    peak = max(d['minimum_peak_bytes'], f['peak_bytes']) + f['retained_bytes'] + f['contingency_bytes']
    needed_inodes = max(d['inode_floor'], f['peak_inodes'] + INODE_RESERVE)
    free = fs.f_bavail * fs.f_frsize
    return dict(free_bytes=free, free_inodes=fs.f_favail, peak_bytes=peak,
                required_bytes=RESERVE + peak, required_inodes=needed_inodes,
                reserve_bytes=RESERVE, reserve_inodes=INODE_RESERVE,
                passed=free >= RESERVE + peak and fs.f_favail >= needed_inodes)


def files(root, hashes=True):
    result = {}
    directory(str(root))
    for p in sorted(root.rglob('*')):
        require(not p.is_symlink(), 'Linked output refused')
        if p.is_dir():
            continue
        s = p.stat()
        require(p.is_file() and s.st_nlink == 1 and s.st_dev == root.stat().st_dev, 'Special/hardlinked/cross-device output refused')
        result[str(p.relative_to(root))] = dict(bytes=s.st_size, allocated_bytes=s.st_blocks * 512)
        if hashes:
            result[str(p.relative_to(root))]['sha256'] = digest(p)
    return result


def external_file(value, root, targets):
    p = Path(value)
    require(p.is_absolute() and p.resolve() == p and p.is_file() and p.stat().st_nlink == 1
            and root in p.parents and all(p != t and t not in p.parents for t in targets),
            'Evidence must be a regular workspace file outside all targets')
    return p


def inspect(d, manifest):
    require(manifest['schema_version'] == 1 and all(manifest[k] == d[k] for k in ('lane', 'job', 'phase')),
            'Registration mismatch')
    items = manifest['targets']; require(isinstance(items, list) and items, 'Missing targets')
    targets = [directory(i['path']) for i in items]
    scratch = Path(d['scratch']); root = Path(d['workspace'])
    for n, p in enumerate(targets):
        require(scratch in p.parents and all(p != q and p not in q.parents and q not in p.parents
                                            for q in targets[:n]), 'Unsafe/overlapping target')
    rows = []
    for p, item in zip(targets, items):
        require(item['kind'] == 'reproducible-output', 'Protected classification')
        inventory = files(p); require(inventory == item['files'], 'Inventory mismatch')
        for key in ('command', 'recovery_reference', 'consumer_evidence'):
            require(isinstance(item[key], str) and bool(item[key].strip()), 'Missing evidence')
        sha = item['source_sha']
        require(isinstance(sha, str) and len(sha) == 40 and all(c in '0123456789abcdef' for c in sha), 'Invalid source revision')
        receipt = external_file(item['receipt'], root, targets)
        require(digest(receipt) == item['receipt_sha256'], 'Receipt mismatch')
        proof = json.loads(receipt.read_text())
        require(proof.get('success') is True and proof.get('source_sha') == sha
                and proof.get('command') == item['command']
                and proof.get('inventory_sha256') == fingerprint(inventory), 'Unmatched successful handoff')
        require(isinstance(item['protected'], dict) and item['protected'], 'Missing protected fingerprints')
        for name, expected in item['protected'].items():
            require(digest(external_file(name, root, targets)) == expected, 'Protected fingerprint mismatch')
        rows.append(dict(path=str(p), files=len(inventory), logical_bytes=sum(x['bytes'] for x in inventory.values()),
                         allocated_bytes=sum(x['allocated_bytes'] for x in inventory.values())))
    return dict(status='inventory-matches', targets=rows, delete_authorized=False,
                limitations='Declared recovery/consumer evidence needs independent operator verification; no cleanup implemented.')


def save(path, data):
    fd, temporary = tempfile.mkstemp(dir=path.parent, prefix='.guard-')
    try:
        with os.fdopen(fd, 'w') as stream:
            json.dump(data, stream, indent=2); stream.flush(); os.fsync(stream.fileno())
        os.replace(temporary, path)
        directory_fd = os.open(path.parent, os.O_RDONLY)
        try:
            os.fsync(directory_fd)
        finally:
            os.close(directory_fd)
    finally:
        if os.path.exists(temporary):
            os.unlink(temporary)


def active(d):
    pointer = Path(d['control']) / 'active.json'
    require(not pointer.is_symlink(), 'Linked state refused')
    if not pointer.exists():
        reports = Path(d['control']) / 'reports'
        require(not reports.exists() or not any(reports.iterdir()), 'Missing active registration; preserve orphan reports')
        return None
    name = json.loads(pointer.read_text())['report']
    require(isinstance(name, str) and len(name) == 37 and name.endswith('.json')
            and all(c in '0123456789abcdef' for c in name[:-5]), 'Invalid active report')
    path = Path(d['control']) / 'reports' / name
    require(path.resolve() == path and path.is_file(), 'Missing active report')
    report = json.loads(path.read_text())
    require(isinstance(report, dict) and {'state', 'config_sha256', 'command', 'capacity',
            'measured_peak_bytes', 'lane', 'job', 'phase'} <= set(report), 'Incomplete active report')
    require(report['state'] in ('running', 'completed', 'interrupted', 'reconciled'), 'Unknown phase state')
    require(isinstance(report['config_sha256'], str) and len(report['config_sha256']) == 64
            and all(c in '0123456789abcdef' for c in report['config_sha256']), 'Invalid configuration fingerprint')
    require(isinstance(report['command'], list) and report['command'] and
            all(isinstance(c, str) for c in report['command']), 'Invalid command receipt')
    require(isinstance(report['capacity'], dict) and report['capacity'].get('reserve_bytes') == RESERVE
            and report['capacity'].get('reserve_inodes') == INODE_RESERVE, 'Invalid capacity receipt')
    integer(report['measured_peak_bytes'])
    if report['state'] == 'completed':
        require(type(report.get('child_returncode')) is int and report['child_returncode'] == 0
                and report.get('group_quiescent') is True
                and isinstance(report.get('inventory'), dict), 'Incomplete success receipt')
    if report['state'] == 'reconciled':
        proof = report.get('reconciliation', {})
        require(proof.get('report_sha256') == report.get('previous_report_sha256')
                and proof.get('report_sha256') and proof.get('processes_stopped') is True
                and proof.get('operator') and proof.get('resolution') and isinstance(proof.get('inventory'), dict),
                'Incomplete reconciliation receipt')
    require(report['state'] in ('completed', 'reconciled') or report['config_sha256'] == fingerprint(d),
            'Changed unresolved configuration')
    return path, report


def leader_status(child):
    # WNOWAIT keeps our child PID/PGID reserved until all signaling is finished.
    require(child.returncode is None, 'Leader already reaped; refuse group signaling')
    result = os.waitid(os.P_PID, child.pid, os.WEXITED | os.WNOHANG | os.WNOWAIT)
    if result is None:
        return None
    return result.si_status if result.si_code == os.CLD_EXITED else -result.si_status


def proc_fields(path):
    try:
        return path.read_text().rsplit(')', 1)[1].split()
    except (FileNotFoundError, ProcessLookupError):
        return None


def live_group(pgid):
    """Linux task states: zombies cannot write; inspect threads as well as leaders."""
    alive = []
    for process in Path('/proc').iterdir():
        if not process.name.isdecimal():
            continue
        fields = proc_fields(process / 'stat')
        if fields is None or int(fields[2]) != pgid:
            continue
        try:
            tasks = list((process / 'task').iterdir())
        except (FileNotFoundError, ProcessLookupError):
            continue
        for task in tasks:
            fields = proc_fields(task / 'stat')
            if fields is not None and fields[0] not in ('Z', 'X'):
                alive.append(int(task.name))
    return alive


def stop(child):
    leader_status(child)  # Never signal a potentially recycled/reaped PID.
    quiet = False
    try:
        os.killpg(child.pid, signal.SIGTERM)
        deadline = time.monotonic() + 2
        killed = False; clear_samples = 0
        while clear_samples < 2:
            clear_samples = 0 if live_group(child.pid) else clear_samples + 1
            if time.monotonic() >= deadline:
                require(not killed, 'Group quiescence unverified; reconciliation required')
                os.killpg(child.pid, signal.SIGKILL); killed = True
                deadline = time.monotonic() + 2
            time.sleep(.02)
        quiet = True
        child.wait(timeout=1)  # Reap only after the final group signal/proof.
    finally:
        if not quiet:
            # Our unreaped leader still pins this group; do not claim completion.
            try:
                os.killpg(child.pid, signal.SIGKILL)
            except ProcessLookupError:
                pass


def supervise(d, command, report, path, parent_pipe, lock_fd):
    child = None; failure = None
    def interrupted(signum, frame):
        raise RuntimeError('Supervisor interrupted')
    def monitor():
        fs = os.statvfs(d['workspace']); inventory = files(Path(d['scratch']), hashes=False)
        size = sum(v['bytes'] for v in inventory.values()) + path.with_suffix('.log').stat().st_size
        report['measured_peak_bytes'] = max(report['measured_peak_bytes'], size)
        require(size <= report['capacity']['peak_bytes'] and fs.f_bavail * fs.f_frsize >= RESERVE
                and fs.f_favail >= INODE_RESERVE, 'Output/reserve exceeded; output retained')
    for sig in (signal.SIGTERM, signal.SIGINT, signal.SIGHUP):
        signal.signal(sig, interrupted)
    report['supervisor_pid'] = os.getpid(); report['group_quiescent'] = False
    try:
        with path.with_suffix('.log').open('x') as log:
            def bounded():
                peak = report['capacity']['peak_bytes']
                resource.setrlimit(resource.RLIMIT_FSIZE, (peak, peak))
            child = subprocess.Popen(command, cwd=d['workspace'], stdout=log, stderr=subprocess.STDOUT,
                                     start_new_session=True, pass_fds=(lock_fd,), preexec_fn=bounded)
            report['child_pid'] = child.pid; save(path, report)
            while True:
                if select.select([parent_pipe], [], [], 0)[0] and not os.read(parent_pipe, 1):
                    raise RuntimeError('Controller lost; reconcile retained output')
                monitor()
                if leader_status(child) is not None:
                    break
                time.sleep(.1)
    except BaseException as error:
        failure = str(error)
    finally:
        if child:
            try:
                report['leader_returncode'] = leader_status(child)
                stop(child); report['group_quiescent'] = True
                monitor()  # Includes writes made by descendants during termination.
                if failure is None:
                    require(child.returncode == 0, 'Child failed; reconcile retained output')
                    inventory = files(Path(d['scratch'])); monitor()
                    report['inventory'] = inventory; report['state'] = 'completed'
            except BaseException as error:
                failure = '; '.join(filter(None, (failure, str(error))))
            report['child_returncode'] = child.returncode
        if failure is not None:
            report['state'] = 'interrupted'; report['error'] = failure
            report.pop('inventory', None)
        save(path, report)
        os.close(parent_pipe)
    return 0 if report['state'] == 'completed' else 3


def run(d, command, lock_fd):
    require(hasattr(os, 'WNOWAIT') and Path('/proc/self/task').is_dir(),
            'Execution requires waitid/WNOWAIT and readable Linux proc task states')
    previous = active(d)
    require(not previous or previous[1]['state'] in ('completed', 'reconciled'), 'Unresolved phase; explicit reconciliation required')
    require(not any(Path(d['scratch']).iterdir()), 'Scratch occupied; preserve and hand off before next run')
    check = capacity(d); require(check['passed'], 'Capacity admission refused')
    reports = Path(d['control']) / 'reports'; reports.mkdir(exist_ok=True); directory(str(reports))
    path = reports / (uuid.uuid4().hex + '.json')
    report = dict(state='running', config_sha256=fingerprint(d), command=command, capacity=check,
                  measured_peak_bytes=0, lane=d['lane'], job=d['job'], phase=d['phase'])
    save(path, report); save(Path(d['control']) / 'active.json', {'report':path.name})
    reader, writer = os.pipe()
    sys.stdout.flush(); sys.stderr.flush()
    pid = os.fork()
    if pid == 0:
        os.close(writer)
        os._exit(supervise(d, command, report, path, reader, lock_fd))
    os.close(reader)
    old = {}
    def interrupt(signum, frame):
        raise InterruptedError('Controller interrupted')
    for sig in (signal.SIGTERM, signal.SIGINT, signal.SIGHUP):
        old[sig] = signal.signal(sig, interrupt)
    try:
        _, status = os.waitpid(pid, 0)
    except InterruptedError:
        os.close(writer); writer = None
        for sig in old:
            signal.signal(sig, signal.SIG_IGN)
        _, status = os.waitpid(pid, 0)
    finally:
        if writer is not None:
            os.close(writer)
        for sig, handler in old.items():
            signal.signal(sig, handler)
    print(json.dumps({'report':str(path), 'state':json.loads(path.read_text())['state']}))
    return os.waitstatus_to_exitcode(status) if os.WIFEXITED(status) else 3


def reconcile(d, receipt_path):
    previous = active(d); require(previous is not None, 'No interrupted phase')
    path, report = previous
    require(report['state'] not in ('completed', 'reconciled'), 'No unresolved phase')
    proof = json.loads(receipt_path.read_text())
    require(proof.get('report_sha256') == digest(path) and proof.get('processes_stopped') is True
            and isinstance(proof.get('resolution'), str) and proof['resolution'].strip()
            and isinstance(proof.get('operator'), str) and proof['operator'].strip()
            and proof.get('inventory') == files(Path(d['scratch'])), 'Incomplete reconciliation evidence')
    # Preserve original diagnostics; record acknowledgment in a new report.
    result = dict(report, state='reconciled', previous_report_sha256=digest(path), reconciliation=proof)
    new = path.parent / (uuid.uuid4().hex + '.json'); save(new, result)
    save(Path(d['control']) / 'active.json', {'report':new.name})
    return dict(report=str(new), state='reconciled', delete_authorized=False)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--config', type=Path, required=True)
    parser.add_argument('--manifest', type=Path)
    parser.add_argument('--receipt', type=Path)
    parser.add_argument('action', choices=('check', 'inspect', 'run', 'reconcile'))
    parser.add_argument('command', nargs=argparse.REMAINDER)
    args = parser.parse_args(); d = config(args.config)
    fd = os.open(d['lock'], os.O_RDWR | os.O_CREAT | os.O_NOFOLLOW, 0o600)
    with os.fdopen(fd, 'a+') as lock:
        require(os.fstat(fd).st_nlink == 1 and stat.S_ISREG(os.fstat(fd).st_mode), 'Nonregular/hardlinked lock refused')
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        command = args.command[1:] if args.command[:1] == ['--'] else args.command
        require(bool(command) == (args.action == 'run'), 'Child command required only for run')
        require(bool(args.manifest) == (args.action == 'inspect') and
                bool(args.receipt) == (args.action == 'reconcile'), 'Action needs its exact evidence argument')
        if args.action == 'run':
            return run(d, command, fd)
        if args.action == 'inspect':
            result = dict(capacity=capacity(d), inventory=inspect(d, json.loads(args.manifest.read_text())))
        elif args.action == 'reconcile':
            result = reconcile(d, args.receipt)
        else:
            result = capacity(d)
        print(json.dumps(result, indent=2))
        return 2 if args.action == 'check' and not result['passed'] else 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except (ValueError, KeyError, TypeError, OSError) as error:
        print(str(error), file=sys.stderr); sys.exit(2)
