import './Pie.scss';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type JSX } from 'react';
import { Tooltip } from '../Tooltip/Tooltip';
import type { DataPoint } from '../../types/data-point';
import { PieSlice } from '../../types/pie-slice';
import { Spinner } from '../Spinner/Spinner';
import type { Brand } from '../../types/brand';

const textOffset: number = 0.85;
const shownDecimals: number = 1;
// text to show for rest of datapoints
const others: string = 'others';
const descriptionHeight: number = 35;
const margin: number = 10;

export interface PieProps {
  unit: [ string, string ];
  colour: Brand;
  description: string;
  results: Array<DataPoint>;
  sort?: boolean;
}

export function Pie(props: PieProps): JSX.Element {
  const [ radius, setRadius ] = useState<number>(0);
  const [ insufficientData, setInsufficientData ] = useState<boolean>(false);
  const [ processedData, processData ] = useState<Array<PieSlice>>([]);
  const [ hoveredIndex, setHoveredIndex ] = useState<number>(-1);
  const hostElement = useRef<HTMLDivElement>(null);

  const percentToArcCoordinates = useCallback((percent: number): [ number, number ] => {
    return [
      Math.sin(2 * Math.PI * percent),
      -1 * Math.cos(2 * Math.PI * percent)
    ];
  }, []);

  const getPath = useCallback((
    startX: number,
    startY: number,
    endX: number,
    endY: number,
    percent: number
  ): string => {
    return [
      `M${ startX * radius } ${ startY * radius }`,
      `A${ radius } ${ radius } 0 ${ percent > 0.5 ? 1 : 0 } 1 ${ endX * radius } ${ endY * radius }`,
      'L0 0Z'
    ].join(' ');
  }, [ radius ]);

  const addOther = useCallback((
    data: Array<PieSlice>,
    cumulativePercent: number,
    total: number,
    rawData?: Array<DataPoint>
  ): Array<PieSlice> => {
    if (
      !!rawData &&
      !!data &&
      rawData.length > data.length
    ) {
      // calculate coordinates
      const [ startX, startY ]: [ number, number ] =
        percentToArcCoordinates(cumulativePercent);
      const textPercent: number = cumulativePercent / 2 + 0.5;
      const [ textX, textY ]: [ number, number ] =
        percentToArcCoordinates(textPercent);
      // calculate value
      const otherAmount: number =
        total -
        data.reduce(
          (acc: number, curr: PieSlice): number => acc + curr.amount,
          0
        );
      // create slice
      data.push(
        new PieSlice(
          rawData.length === data.length + 1 ?
            rawData[rawData.length - 1].key :
            others,
          otherAmount,
          (1 - cumulativePercent) * 100,
          [ textX * 0.85 * radius, textY * 0.85 * radius ],
          getPath(startX, startY, 0, -1, 1 - cumulativePercent)
        )
      );
    }
    return data;
  }, [ radius, getPath, percentToArcCoordinates ]);

  const createSlices = useCallback((rawData: Array<DataPoint>): Array<PieSlice> => {
    let cumulativePercent: number = 0;
    let textPercent: number;
    let startX: number;
    let startY: number;
    let textX: number;
    let textY: number;
    // calculate total value
    const total: number = rawData.reduce(
      (acc: number, curr: DataPoint): number => acc + curr.amount,
      0
    );
    let data: Array<PieSlice> = rawData
      .slice(0, 10)
      .map((unit: DataPoint): PieSlice => {
        // calculate starting arc coordinates from current cumulative percentage
        [ startX, startY ] = percentToArcCoordinates(cumulativePercent);
        // calculate percentage of current slice
        const percent: number = unit.amount / total;
        textPercent = cumulativePercent + percent / 2;
        // increment cumulative percentage
        cumulativePercent += percent;
        // calculate ending arc coordinates from incremented cumulative percentage
        const [ endX, endY ]: [ number, number ] = percentToArcCoordinates(cumulativePercent);
        // calculate coordinates for displaying percentage
        [ textX, textY ] = percentToArcCoordinates(textPercent);
        // create slice object
        return new PieSlice(
          unit.key,
          unit.amount,
          percent * 100,
          [
            textX * textOffset * radius,
            textY * textOffset * radius
          ],
          getPath(startX, startY, endX, endY, percent)
        );
      });
    // add rest of datapoints (beyond 10)
    data = addOther(data, cumulativePercent, total, rawData);
    return data;
  }, [ radius, addOther, getPath, percentToArcCoordinates ]);

  useEffect((): void => {
    if (!props.results) {
      processData([]);
      return;
    }

    if (!props.results.length || !props.results.some(
      (point: DataPoint): boolean => point.amount > 0
    )) {
      setInsufficientData(true);
      return;
    }

    setInsufficientData(false);
    processData(
      createSlices(
        props.sort ?
          (props.results || []).sort(
            (a: DataPoint, b: DataPoint): number => b.amount - a.amount
          ) :
          props.results || []
      )
    );
  }, [ props.results, props.sort, createSlices ]);

  useEffect((): void => {
    const { width, height } = hostElement.current?.getBoundingClientRect() || { width: 0, height: 0 };
    setRadius((Math.min(width - margin, height - descriptionHeight - margin) - 10) / 2);
  }, [ hostElement ]);

  return (
    <div
      ref={ hostElement }
      style={ { width: '100%', height: '100%', '--charter-pie-colour': props.colour.value } as CSSProperties }
      className={ `pie-container ${ !props.colour.value ? 'colourful' : '' }` }
      onMouseLeave={ (): void => setHoveredIndex(-1) }
    >
      { insufficientData && <h1 id="insufficient-data">Insufficient datapoints to display chart</h1> }
      { !insufficientData && !!processedData?.length && (
        <div className="pie">
          <svg
            width={ radius * 2 }
            height={ radius * 2 + descriptionHeight }
          >
            <text className="description" x="50%" y="17">{ props.description }</text>
            <g style={ { transform: `translate(0, ${ descriptionHeight }px)` } }>
              (
              <g
                className={ `pie-arcs ${ hoveredIndex > -1 ? 'faded' : '' }` }
                style={ { transform: `translate(${ radius }px,${ radius }px)` } }
              >
                { processedData.length === 1 && (
                  <>
                    <circle r={ radius } cx="0" cy="0" className="pie-arc slice-0" onMouseOver={ (): void => setHoveredIndex(0) } />
                    <text>100%</text>
                  </>
                ) }
                { processedData.length > 1 && (
                  <>
                    { processedData.map(
                      (slice: PieSlice, i: number): JSX.Element => (
                        <g
                          key={ slice.name }
                          className={ `pie-arc slice-${ i }` }
                          onMouseOver={ (): void => setHoveredIndex(i) }
                        >
                          <path d={ slice.path } className={ hoveredIndex === i ? 'highlighted' : '' } />
                          { slice.percent > 5 && (
                            <text style={ { transform: `translate(${ slice.textPosition[0] }px,${ slice.textPosition[1] }px)` } }>
                              { slice.percent.toFixed(shownDecimals) }
                              %
                            </text>
                          ) }
                        </g>
                      )
                    ) }
                  </>
                ) }
              </g>
              )
            </g>
          </svg>
          { hoveredIndex > -1 && hoveredIndex < processedData.length && (
            <div
              className="tooltip-wrapper"
              style={ { transform: `translate(calc(${ processedData[hoveredIndex].textPosition[0] }px - 50%),calc(${ processedData[hoveredIndex].textPosition[1] }px + 50%))` } }
            >
              <Tooltip name={ processedData[hoveredIndex].name } amounts={ [ [ processedData[hoveredIndex].amount, processedData[hoveredIndex].amount > 1 ? props.unit[1] : props.unit[0] ] ] } />
            </div>
          ) }
        </div>
      )}
      { !props.results && <Spinner /> }
    </div>
  );
}
