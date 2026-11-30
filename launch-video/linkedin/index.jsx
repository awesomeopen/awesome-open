import React from 'react';
import {AbsoluteFill, Composition, Img, Sequence, Still, interpolate, registerRoot, useCurrentFrame} from 'remotion';
import logo from './assets/jumper01_256.png';
import result from './assets/panel-result.png';
import startQuery from './assets/query-start.png';
import partialQuery from './assets/query-partial.png';
import fullQuery from './assets/query-full.png';
import trace from './assets/trace.json';
import './layout.css';

const fps = 24;
const holds = [5, 10, 7, 8, 8, 11, 7];
const duration = holds.reduce((sum, seconds) => sum + seconds, 0);
const calls = ['list_sections({})', 'list_find({query:', 'list_get({id: result.id})'];
const values = ['Development & Code Tools', trace.tools[1][1].split(' · ')[0], trace.tools[2][1].split('/').slice(-2).join('/')];
const labels = ['Browse the sections', 'Find the skill', 'Read its instructions'];

function Stage({children, footer, light = false}) {
  return <AbsoluteFill className={'stage' + (light ? ' paper' : '')}>
    <header><span className="wordmark">WebMCPlet</span><span className="logo"><Img src={logo}/></span></header>
    <main>{children}</main><footer>{footer}</footer>
  </AbsoluteFill>;
}
function Heading({eyebrow, children}) {
  return <><div className="eyebrow">{eyebrow}</div><h1>{children}</h1></>;
}
function Architecture() {
  return <div className="architecture">
    <div className="node"><small>List maintainer</small><b>Awesome List README</b></div>
    <div className="wire"><span>import at build time</span></div>
    <div className="node source"><small>On your static page</small><strong>list.json + webmcplet.js</strong></div>
    <div className="fork"><i/><i/></div>
    <div className="twins"><div className="node"><small>People</small><b>Search panel</b></div>
    <div className="node"><small>Browser agents</small><b>WebMCP tools</b></div></div>
  </div>;
}
export function InstallCard() {
  return <Stage light footer="Jumper MCP  /  github.com/JumperMCP/webmcplet">
    <Heading eyebrow="Integration diagram">One list.<br/>Two ways in.</Heading>
    <Architecture/>
    <p className="deck small">Host both files together. Visitors can search the panel. A browser with WebMCP support can query the same entries.</p>
  </Stage>;
}
export function TraceCard() {
  return <Stage footer="Independent Composio showcase  /  WebMCPlet v0.3.0">
    <Heading eyebrow="Recorded browser calls">How the browser<br/>found the skill.</Heading>
    <div className="stack">{calls.map((call, i)=><div className="traceRow" key={call}>
      <span className="index">0{i+1}</span><div><small>{labels[i]}</small><code>{i===1 ? 'list_find(…)':call}</code>{i===1 && <div className="queryHint">query = "Webapp Testing"</div>}<b>{values[i]}</b></div>
    </div>)}</div>
  </Stage>;
}
function ToolShot({i}) {
  const f = useCurrentFrame();
  const show = interpolate(f, [18,30], [0,1], {extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return <Stage footer="Recorded with the Chromium WebMCP test client  /  v0.3.0">
    <Heading eyebrow={'Browser call  /  0'+(i+1)+' of 03'}>{[<>What’s on<br/>this list?</>,<>Which entry<br/>matches?</>,<>Where are the<br/>instructions?</>][i]}</Heading>
    <div className="terminal"><small>Tool call</small><code>{i===1 ? <>list_find({'{'}<br/>&nbsp; query: "Webapp Testing"<br/>{'}'})</>:calls[i]}</code>
    <div className="response" style={{opacity:show}}><small>{['One of 11 sections','Matching entry','Source file'][i]}</small><b>{values[i]}</b></div></div>
    <p className="deck">{['The page offers a directory of sections.','The browser gets a named result and its ID.','The entry links straight to the skill’s own guide.'][i]}</p>
  </Stage>;
}
function Intro() {
  return <Stage footer="Independent preview using Composio’s Awesome Claude Skills">
    <Heading eyebrow="Searching an Awesome List">Which skill<br/>can test my<br/><em>web app?</em></Heading>
    <div className="introRule"/><p className="deck">Start with a list of Claude skills.<br/>Find the one that uses Playwright.</p>
  </Stage>;
}
function PanelShot() {
  const frame=useCurrentFrame();
  const query=frame < 10 ? startQuery : frame < 24 ? partialQuery : fullQuery;
  return <Stage light footer="Captured from the WebMCPlet search panel  /  independent preview">
    <Heading eyebrow="The visitor’s view">Here’s the skill.</Heading>
    <div className="capture"><small>WebMCPlet panel · cropped capture</small><Img className="inputShot" src={query}/>
      <Img className="resultShot" src={result} style={{opacity:frame>=35?1:0}}/></div>
    <p className="deck">A visitor can open this result. A browser can find it through the page’s tools, too.</p>
  </Stage>;
}
function Close() {
  return <Stage footer="Jumper MCP  /  WebMCPlet"><Heading eyebrow="For Awesome List maintainers">Try it on<br/><em>your list.</em></Heading>
    <p className="deck">Build the index from your README. Add the script to your page.</p>
    <div className="cta">github.com/JumperMCP/<b>webmcplet</b></div></Stage>;
}
export function Film() {
  const shots=[<Intro/>,<PanelShot/>,<ToolShot i={0}/>,<ToolShot i={1}/>,<ToolShot i={2}/>,<InstallCard/>,<Close/>];
  let from=0;
  return shots.map((shot,i)=>{const start=from;from+=holds[i]*fps;
    return <Sequence from={start} durationInFrames={holds[i]*fps} key={i}>{shot}</Sequence>;
  });
}
function Root() {
  const size={width:1080,height:1350};
  return <><Composition id="LinkedInFilm" component={Film} {...size} fps={fps} durationInFrames={duration*fps}/>
    <Still id="OneListTwoWays" component={InstallCard} {...size}/><Still id="BrowserTrace" component={TraceCard} {...size}/></>;
}
registerRoot(Root);
