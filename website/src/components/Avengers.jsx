import LiveExample from './LiveExample.jsx';
import antMan from '../../../examples/src/images/ant_man.png?url';
import blackWidow from '../../../examples/src/images/black_widow.png?url';
import captain from '../../../examples/src/images/captain_america.png?url';
import fury from '../../../examples/src/images/fury.png?url';
import hawkeye from '../../../examples/src/images/hawkeye.png?url';
import ironMan from '../../../examples/src/images/ironman.png?url';
import loki from '../../../examples/src/images/loki.png?url';
import thor from '../../../examples/src/images/thor.png?url';
import warMachine from '../../../examples/src/images/war_machine.png?url';
import './avengers.css';

const heroes = [
  { name: 'Ant-Man', image: antMan, ability: 'Changes size' },
  { name: 'Black Widow', image: blackWidow, ability: 'Espionage' },
  { name: 'Captain America', image: captain, ability: 'Shield combat' },
  { name: 'Director Fury', image: fury, ability: 'Strategic planning' },
  { name: 'Hawkeye', image: hawkeye, ability: 'Archery' },
  { name: 'Iron Man', image: ironMan, ability: 'Powered armor' },
  { name: 'Loki', image: loki, ability: 'Illusions' },
  { name: 'Thor', image: thor, ability: 'Controls lightning' },
  { name: 'War Machine', image: warMachine, ability: 'Armored flight' },
];

const code = `function Team() {
  const [team, setTeam] = React.useState(heroes);
  const [selected, setSelected] = React.useState('Ant-Man');

  function toggle(hero) {
    const next = team.includes(hero)
      ? team.filter(member => member !== hero)
      : [...team, hero];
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

render(<Team />);`;

export default function Avengers() {
  return (
    <div className="avengers">
      <LiveExample code={code} scope={{ heroes }} />
    </div>
  );
}
