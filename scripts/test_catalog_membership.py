"""Synthetic editorial rehearsals; no membership or publication is activated."""
from copy import deepcopy
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

import catalog_membership as m


def record(n):
    url = f'https://github.com/example/open{n}'
    return dict(id=hashlib.sha256(url.encode()).hexdigest(), url=url, name=f'Open{n}',
                categories=['creative'], aliases=['Old name'], evidence={'date':'2026-12-05'},
                artwork={'sha256':'d'*64})


def state(n):
    return m.snapshot({'projects':[record(i) for i in range(n)]}, 'a'*40,
                      {'README.source.md':'b'*64, 'data/chart_observations.json':'c'*64})


def change(n, section='catalog', replaces=None):
    return dict(record=record(n), section=section, note=None if section=='catalog' else ('Needs New install documentation' if section=='revisit' else ('Synthetic collection-fit decision — https://github.com/awesomeopen/awesome-open/pull/450' if section=='formerly_listed' else 'A useful niche tool.')),
                review=dict(sources=[{'url':'https://github.com/example/docs', 'revision':'d'*40}],
                    checked_at='2026-12-05', editor='Synthetic reviewer',
                    decision_url='https://github.com/awesomeopen/awesome-open/pull/450',
                    reason='Synthetic collection-fit decision', trigger='New install documentation' if section=='revisit' else None),
                replaces=replaces)


def proposal(current, *changes):
    return dict(base_digest=m.digest(current), changes=list(changes))


class MembershipTests(unittest.TestCase):
    def test_grandfather_counts_and_zero_move(self):
        for n, remaining in [(609,58),(667,0),(668,0)]:
            current=state(n);before=deepcopy(current)
            result=m.transition(current,proposal(current))
            self.assertEqual(result,before);self.assertEqual(m.report(result)['remaining'],remaining)
            self.assertEqual(current,before)

    def test_cross_categories_use_one_identity(self):
        current=state(667);key=record(0)['id']
        current['entries'][key]['record']['categories']=['creative','gaming']
        self.assertEqual(m.count(current),667)
        partial=deepcopy(current);partial['entries'][key]['record']['categories']=['creative']
        self.assertEqual(m.count(partial),667)  # Removing one cross-list row frees no slot.
        outgoing=change(0,'formerly_listed');outgoing['record']['categories']=['creative']
        with self.assertRaisesRegex(ValueError,'Record/evidence mutation'):
            m.transition(current,proposal(current,outgoing,change(667,replaces=key)))

    def test_overflow_is_atomic(self):
        current=state(666);before=deepcopy(current)
        with self.assertRaisesRegex(ValueError,'ceiling'):
            m.transition(current,proposal(current,change(666),change(667)))
        self.assertEqual(current,before)

    def test_two_final_slot_plans_need_fresh_state(self):
        current=state(666);a=proposal(current,change(666));b=proposal(current,change(667))
        self.assertEqual(m.count(m.transition(current,b)),667)
        accepted=m.transition(current,a)
        self.assertEqual(m.count(accepted),667)
        self.assertEqual(m.count(accepted)+1,668)  # Recomputed second admission overflows.
        with self.assertRaisesRegex(ValueError,'Stale base'):m.transition(accepted,b)
        with self.assertRaisesRegex(ValueError,'replacement'):
            m.transition(accepted,proposal(accepted,change(667)))
        # This is the validator boundary, not proof of a GitHub merge lock.

    def test_replacement_retains_exact_identity_payload_and_manifest(self):
        current=state(667);old=record(0)['id'];before=deepcopy(current)
        result=m.transition(current,proposal(current,change(0,'formerly_listed'),change(667,replaces=old)))
        self.assertEqual(m.count(result),667)
        self.assertEqual(result['entries'][old]['record'],current['entries'][old]['record'])
        self.assertEqual(result['retention'],current['retention'])
        for key,entry in current['entries'].items():
            if key!=old:self.assertEqual(result['entries'][key],entry)
        self.assertTrue(all(e['effective_publication_revision'] is None for e in result['events']))
        self.assertEqual(current,before)

    def test_forward_repair_retains_new_history(self):
        current=state(667);old=record(0)['id'];new=record(667)['id']
        replaced=m.transition(current,proposal(current,change(0,'formerly_listed'),change(667,replaces=old)))
        restored=m.transition(replaced,proposal(replaced,change(667,'formerly_listed'),change(0,replaces=new)))
        self.assertEqual(m.count(restored),667);self.assertEqual(len(restored['events']),4)
        self.assertEqual(restored['events'][:2],replaced['events'])
        self.assertEqual(restored['events'][0]['review'],change(0,'formerly_listed')['review'])
        self.assertEqual(restored['events'][0]['note'],change(0,'formerly_listed')['note'])
        self.assertEqual(restored['entries'][new]['record'],record(667))
        with self.assertRaisesRegex(ValueError,'Stale base'):
            m.transition(restored,proposal(current))

    def test_partial_or_unrelated_replacement_refused(self):
        current=state(667);old=record(0)['id']
        for changes in [(change(667,replaces=old),),(change(0,'found'),change(667,replaces=old))]:
            with self.assertRaises(ValueError):m.transition(current,proposal(current,*changes))
        departure=change(0,'formerly_listed');departure['review']['decision_url']='https://github.com/awesomeopen/awesome-open/pull/451'
        with self.assertRaisesRegex(ValueError,'one reviewed decision'):
            m.transition(current,proposal(current,departure,change(667,replaces=old)))

    def test_minimal_notes_and_unchanged_revisit(self):
        current=state(2);note=change(3,'revisit');result=m.transition(current,proposal(current,note))
        row=m.report(result)['field_notes']['revisit'][0]
        self.assertEqual(set(row),{'name','url','note'});self.assertNotIn('artwork',row)
        self.assertEqual(m.count(result),2)
        with self.assertRaisesRegex(ValueError,'Unchanged finding'):
            m.transition(result,proposal(result,note))
        note['review']['trigger']=None
        with self.assertRaisesRegex(ValueError,'named trigger'):m.transition(current,proposal(current,note))

    def test_unsupported_or_malformed_findings_fail(self):
        current=state(1)
        for mutate in [lambda x:x.update(review=None),lambda x:x['review'].update(sources=[]),
                       lambda x:x['review']['sources'][0].update(revision='branch'),
                       lambda x:x['review']['sources'][0].update(url='https://user:secret@example.com'),
                       lambda x:x.update(section='formerly_listed'),lambda x:x.update(note='x'*501)]:
            note=change(2,'found');mutate(note)
            with self.assertRaises(ValueError):m.transition(current,proposal(current,note))

    def test_rename_successor_and_outage_do_not_rewrite_identity(self):
        current=state(2)
        for field,value in [('name','Renamed'),('url','https://github.com/example/successor'),('evidence',{'status':'unavailable'})]:
            departure=change(0,'formerly_listed');departure['record'][field]=value
            with self.assertRaises(ValueError):m.transition(current,proposal(current,departure))
        successor=m.transition(current,proposal(current,change(5)))
        self.assertEqual(successor['entries'][record(0)['id']],current['entries'][record(0)['id']])

    def test_no_popularity_or_license_threshold(self):
        current=state(1);candidate=change(2)
        candidate['record'].update(stars=0,archived=True,license='proprietary',deployment='hosted')
        self.assertEqual(m.count(m.transition(current,proposal(current,candidate))),2)

    def test_revision_and_event_tampering_fail(self):
        with self.assertRaisesRegex(ValueError, 'revision mismatch'):
            m.snapshot({'projects':[record(0)], 'source_sha':'f'*40},'a'*40,{'source':'b'*64})
        current=state(1);result=m.transition(current,proposal(current,change(2,'found')))
        result['events'][0]['effective_publication_revision']='f'*40
        with self.assertRaisesRegex(ValueError,'cannot claim publication'):m.validate(result)
        result['events'][0]['effective_publication_revision']=None
        result['events'][0]['to']='catalog'
        result['events'][0]['note']=None
        with self.assertRaisesRegex(ValueError,'destination mismatch'):m.validate(result)

    def test_schema_identity_and_activation_fail_closed(self):
        for mutate in [lambda x:x.update(mode='active'),lambda x:x.update(revision='main'),
                       lambda x:x.update(retention={}),lambda x:x.update(extra=True)]:
            current=state(1);mutate(current)
            with self.assertRaises(ValueError):m.validate(current)
        duplicate={'projects':[record(0),record(0)]}
        with self.assertRaisesRegex(ValueError,'Duplicate'):m.snapshot(duplicate,'a'*40,{'source':'b'*64})

    def test_cli_snapshot_check_and_failure_leave_inputs_unchanged(self):
        with tempfile.TemporaryDirectory() as td:
            root=Path(td);catalog=root/'catalog.json';retention=root/'retention.json'
            catalog.write_text(json.dumps({'projects':[record(0)]}));retention.write_text(json.dumps({'source':'b'*64}))
            script=Path(m.__file__)
            run=subprocess.run([sys.executable,str(script),'snapshot','--catalog',str(catalog),
                '--revision','a'*40,'--retention',str(retention)],capture_output=True,text=True,check=True)
            current=json.loads(run.stdout)['state'];base=root/'state.json';changefile=root/'proposal.json'
            base.write_text(json.dumps(current));changefile.write_text(json.dumps(proposal(current,change(1,'found'))))
            before={p.name:p.read_bytes() for p in root.iterdir()}
            cmd=[sys.executable,str(script),'check','--current',str(base),'--proposal',str(changefile)]
            result=subprocess.run(cmd,capture_output=True,text=True,check=True)
            self.assertEqual(json.loads(result.stdout)['report']['catalog_count'],1)
            self.assertEqual(before,{p.name:p.read_bytes() for p in root.iterdir()})
            changefile.write_text(json.dumps({'base_digest':'f'*64,'changes':[]}))
            failed=subprocess.run(cmd,capture_output=True,text=True)
            self.assertEqual(failed.returncode,2);self.assertEqual(failed.stdout,'');self.assertIn('Stale base',failed.stderr)


if __name__=='__main__':
    unittest.main()
