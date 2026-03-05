import { useEffect, useState, type CSSProperties, type JSX } from 'react';
import { Tooltip } from '../Tooltip/Tooltip';
import type { DataPoint } from '../../types/data-point';
import './Ranking.scss';
import { Spinner } from '../Spinner/Spinner';
import type { Brand } from '../../types/brand';

const barHeight: number = 40;

export interface RankProps {
  unit: [ string, string ];
  colour: Brand;
  description: string;
  results: Array<DataPoint>;
  limit: number;
}

export function Ranking(props: RankProps): JSX.Element {
  const [ maximum, setMaximum ] = useState<number>(0);
  const [ insufficientData, setInsufficientData ] = useState<boolean>(false);
  const [ limitedResults, setLimitedResults ] = useState<Array<DataPoint>>([]);
  const [ hoveredRowIndex, setHoveredRowIndex ] = useState<number>(-1);

  useEffect((): void => {
    if (!props.results) {
      setLimitedResults([]);
      return;
    }

    if (!props.results.length || !props.results.some(
      (point: DataPoint): boolean => point.amount > 0
    )) {
      setInsufficientData(true);
      return;
    }

    setInsufficientData(false);

    setMaximum(
      Math.max(...((props.results || []).map(
        (result: DataPoint): number => result.amount
      )))
    );
    setLimitedResults(
      (props.results || [])
        .sort(
          (a: DataPoint, b: DataPoint): number => b.amount - a.amount
        )
        .slice(0, props.limit)
    );
  }, [ props.results, props.limit ]);

  return (
    <div className={ `ranking ${ !props.colour.value ? 'colourful' : '' }` } style={ { '--charter-ranking-colour': props.colour.value } as CSSProperties } onMouseLeave={ (): void => setHoveredRowIndex(-1) }>
      { insufficientData && <h1 id="insufficient-data">Insufficient datapoints to display chart</h1> }
      { !insufficientData && !!limitedResults && !!limitedResults.length && (
        <svg className="report-table" height={ 17 + 40 + limitedResults.length * (barHeight + 2) + 'px' }>
          <text className="description" x={ 50 + '%' } y="16">{ props.description }</text>
          <g className="ruler">
            <rect width={ 95 + '%' } height="1" />
            <rect width="1" height="15" />
            <rect x={ 90 + '%' } width="1" height="15" />
            <text x="0" y="30">0</text>
            <text x={ 90 + '%' } y="30">{ limitedResults[0]?.amount ? limitedResults[0].amount : 0 }</text>
          </g>
          { limitedResults.map(
            (value: DataPoint, i: number): JSX.Element => (
              <g
                key={ value.key }
                className="bar"
                onMouseOver={ (): void => setHoveredRowIndex(i) }
                style={ { transform: `translate(11px, ${ i * 42 + 60 }px)` } }
              >
                <rect
                  id={ 'bar-' + i }
                  className={ `bar-background ${ hoveredRowIndex === i ? 'hovered' : '' }` }
                  width={ 95 + '%' }
                  height={ barHeight }
                />
                <rect
                  id={ 'bar-fill-' + i }
                  className={ `bar-fill ${ hoveredRowIndex > -1 && hoveredRowIndex !== i ? 'faded' : '' }` }
                  style={ {
                    fillOpacity: hoveredRowIndex > -1 && hoveredRowIndex === i ? 1 : 0.25 + value.amount / maximum * 0.75,
                    strokeOpacity:
                      hoveredRowIndex > -1 && hoveredRowIndex === i ? 1 : 0.25 + value.amount / maximum * 0.75
                  } }
                  width={ (value.amount / limitedResults[0].amount) * 90 + '%' }
                  height={ barHeight }
                />
                <text x="10" y="25">
                  { value.key }
                  (
                  { value.amount }
                  { value.amount > 1 ? props.unit[1] : props.unit[0] }
                  )
                </text>
              </g>
            )
          ) }
        </svg>
      ) }
      { !!limitedResults?.length && (hoveredRowIndex > -1) &&
        !!limitedResults[hoveredRowIndex].amount && (
        <div className="tooltip-wrapper" style={ { left: 50 + '%', top: 25 + hoveredRowIndex * (barHeight + 2) + 'px' } }>
          <Tooltip name={ limitedResults[hoveredRowIndex].key } amounts={ [ [ limitedResults[hoveredRowIndex].amount, limitedResults[hoveredRowIndex].amount > 1 ? props.unit[1] : props.unit[0] ] ] } />
        </div>
      ) }
      { !props.results && <Spinner /> }
    </div>
  );
}
