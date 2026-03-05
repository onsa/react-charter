import React, { type CSSProperties, type JSX } from 'react';
import { Counter } from 'react-charter/Counter';
import { Ranking } from 'react-charter/Ranking';
import { Pie } from 'react-charter/Pie';
import { TimeLine } from 'react-charter/TimeLine';

export default function App(): JSX.Element {
  return (
    <div style={ { fontFamily: 'sans-serif' } }>
      <div style={ { display: 'flex', justifyContent: 'center' } }>
        <div style={ {
          width: '350px',
          height: '300px',
          margin: '15px',
          '--charter-counter-colour': 'red'
        } as CSSProperties }
        >
          <Counter
            results={ 526658 }
            description="Sheep in Donegal"
            colours={ [
              { threshold: 1, colour: { name: '', value: 'black' } }
            ] }
          />
        </div>

        <div style={ {
          width: '900px',
          height: '300px',
          margin: '15px',
          border: '1px solid green',
          '--charter-ranking-colour': 'green'
        } as CSSProperties }
        >
          <Ranking
            unit={ [ 'person', 'people' ] }
            colour={ { name: '', value: 'green' } }
            description="Towns in Donegal"
            results={ [
              { key: 'Bealach Féich', amount: 5406 },
              { key: 'Na Gleannta', amount: 927 },
              { key: 'Dún na nGall', amount: 2749 },
              { key: 'Baile na Finne', amount: 88 },
              { key: 'An Clochán', amount: 488 }
            ] }
            limit={ 10 }
          />
        </div>

        <div style={ {
          width: '500px',
          height: '500px',
          margin: '15px',
          border: '1px solid blue',
          '--charter-pie-colour': 'red'
        } as CSSProperties }
        >
          <Pie
            unit={ [ 'person', 'people' ] }
            colour={ { name: '', value: '' } }
            description="Age groups in Donegal"
            results={ [
              { key: '0-17 years', amount: 41372 },
              { key: '18-64 years', amount: 96089 },
              { key: '65+ years', amount: 29623 }
            ] }
            sort={ false }
          />
        </div>
      </div>

      <div style={ { display: 'flex', justifyContent: 'center' } }>
        <div style={ {
          width: '1500px',
          height: '400px',
          margin: '15px',
          border: '1px solid orange',
          '--charter-timeline-colour': 'orange'
        } as CSSProperties }
        >
          <TimeLine
            unit={ [ 'EUR', 'EUR' ] }
            results={ [
              { key: new Date('2025-01-01'), amount: 253027 },
              { key: new Date('2025-02-01'), amount: 218128 },
              { key: new Date('2025-03-01'), amount: 285780 },
              { key: new Date('2025-04-01'), amount: 230946 },
              { key: new Date('2025-05-01'), amount: 206106 },
              { key: new Date('2025-06-01'), amount: 240278 },
              { key: new Date('2025-07-01'), amount: 274422 },
              { key: new Date('2025-08-01'), amount: 255510 },
              { key: new Date('2025-09-01'), amount: 243947 },
              { key: new Date('2025-10-01'), amount: 251529 },
              { key: new Date('2025-11-01'), amount: 261825 },
              { key: new Date('2025-12-01'), amount: 250837 }
            ] }
            colour={ { name: '', value: 'orange' } }
            description="Average monthly property sale price in Donegal"
            shortDateFormat={ { month: 'long' } }
          />
        </div>
      </div>
    </div>
  );
}
