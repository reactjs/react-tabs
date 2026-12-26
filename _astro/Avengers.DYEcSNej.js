import{t as e}from"./LiveExample.sdjrgF5_.js";/* empty css                          */import{a as t}from"./src.DhJqMSg8.js";var n=t(),r=[{name:`Ant-Man`,image:`/react-tabs/_astro/ant_man.BohhFVj3.png`,ability:`Changes size`},{name:`Black Widow`,image:`/react-tabs/_astro/black_widow.ECqSM-Yv.png`,ability:`Espionage`},{name:`Captain America`,image:`/react-tabs/_astro/captain_america.CGyjT98Y.png`,ability:`Shield combat`},{name:`Director Fury`,image:`/react-tabs/_astro/fury.DH9Ctc6d.png`,ability:`Strategic planning`},{name:`Hawkeye`,image:`/react-tabs/_astro/hawkeye.4wXE7j10.png`,ability:`Archery`},{name:`Iron Man`,image:`/react-tabs/_astro/ironman.BsXFEB6N.png`,ability:`Powered armor`},{name:`Loki`,image:`/react-tabs/_astro/loki.B897WZgt.png`,ability:`Illusions`},{name:`Thor`,image:`/react-tabs/_astro/thor.BpOVPxk2.png`,ability:`Controls lightning`},{name:`War Machine`,image:`/react-tabs/_astro/war_machine.Df1faxsb.png`,ability:`Armored flight`}],i=`function Team() {
  const [team, setTeam] = React.useState(heroes);
  const [selected, setSelected] = React.useState('Ant-Man');

  function toggle(hero) {
    const next = team.includes(hero)
      ? team.filter(member => member !== hero)
      : heroes.filter(member => member === hero || team.includes(member));
    setTeam(next);
    if (hero.name === selected || team.length === 0) {
      setSelected(next[0]?.name);
    }
  }

  return (
    <>
      <fieldset>
        <legend>Choose your team</legend>
        {heroes.map(hero => (
          <label key={hero.name}>
            <input type="checkbox" checked={team.includes(hero)}
              onChange={() => toggle(hero)} />
            {hero.name}
          </label>
        ))}
      </fieldset>
      {team.length === 0 ? <p>Choose a team member.</p> : (
        <Tabs selectedKey={selected} onSelect={setSelected}>
          <TabList aria-label="Avengers">
            {team.map(({ name, image }) => (
              <Tab key={name} itemKey={name}>
                <img src={image} alt={name} width="40" height="40" />
              </Tab>
            ))}
          </TabList>
          {team.map(({ name, ability }) => (
            <TabPanel key={name} itemKey={name} tabIndex={0}>
              <strong>{name}</strong> · {ability}
            </TabPanel>
          ))}
        </Tabs>
      )}
    </>
  );
}

render(<Team />);`;function a(){return n.jsx(`div`,{className:`avengers`,children:n.jsx(e,{code:i,scope:{heroes:r}})})}export{a as default};