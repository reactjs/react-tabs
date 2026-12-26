import { Tab, TabList, TabPanel, Tabs } from 'react-tabs';
import './palette.css';

const palettes = {
  Indigo: ['#E4E2FF', '#B4ACFF', '#8476FB', '#5745E8', '#382BA8', '#201958'],
  Teal: ['#CCFBF1', '#79E7D5', '#2CC8AF', '#009981', '#006859', '#063E3A'],
  Copper: ['#FFE6D2', '#FFBB8A', '#F68954', '#D85926', '#9B391B', '#572010'],
};

export default function Palette() {
  return (
    <div className="not-content demo palette">
      <Tabs defaultKey="Indigo">
        <TabList aria-label="Color palettes">
          {Object.keys(palettes).map((name) => (
            <Tab key={name} itemKey={name}>
              {name}
            </Tab>
          ))}
        </TabList>
        {Object.entries(palettes).map(([name, colors]) => (
          <TabPanel key={name} itemKey={name} tabIndex={0}>
            {colors.map((color) => (
              <div key={color}>
                <div style={{ backgroundColor: color }} />
                <code>{color}</code>
              </div>
            ))}
          </TabPanel>
        ))}
      </Tabs>
    </div>
  );
}
