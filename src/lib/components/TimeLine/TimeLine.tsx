import './TimeLine.scss';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type JSX } from 'react';
import { Tooltip } from '../Tooltip/Tooltip';
import type { TimeDataPoint } from '../../types/time-data-point';
import type { Brand } from '../../types/brand';
import { Spinner } from '../Spinner/Spinner';

// margin so the first X label isn't truncated
const leftMargin: number = 30;
// height of X legends
const axisXLegendHeight: number = 30;
// height of X legends
const axisYLegendHeight: number = 30;
// height of description bar
const descriptionHeight: number = 35;
// gap between columns
const gap: number = 5;
// date formats
const shortFormat: Intl.DateTimeFormatOptions = {
  weekday: 'narrow'
};
const longFormat: Intl.DateTimeFormatOptions = {
  weekday: 'long',
  day: 'numeric',
  month: 'long'
};

interface TimeLineProps {
  unit: [ string, string ];
  results: Array<TimeDataPoint>;
  colour: Brand;
  description: string;
  locale?: Intl.LocalesArgument;
  shortDateFormat?: Intl.DateTimeFormatOptions;
  longDateFormat?: Intl.DateTimeFormatOptions;
}

export function TimeLine(props: TimeLineProps): JSX.Element {
  const [ emSize, setEmSize ] = useState<number>(0);
  const [ insufficientData, setInsufficientData ] = useState<boolean>(false);
  const [ outerDimensions, setOuterDimensions ] = useState<{ x: number; y: number; left: number; top: number }>();
  const [ hoveredIndex, setHoveredIndex ] = useState<number>(-1);
  const [ barWidth, setBarWidth ] = useState<number>(30);
  const [ pixelValueRatio, setPixelValueRatio ] = useState<number>(1);
  const hostElement = useRef<HTMLDivElement>(null);

  const resetDimensions = useCallback((): { x: number; y: number; left: number; top: number } => {
    if (!hostElement.current) {
      return { x: 0, y: 0, left: 0, top: 0 };
    }

    // dimensions of host element
    const hostDimensions: DOMRect = hostElement.current.getBoundingClientRect();
    return {
      x: hostDimensions.width,
      y: hostDimensions.height,
      left: hostDimensions.left,
      top: hostDimensions.top
    };
  }, []);

  const calculateEmSize = useCallback((): number => {
    if (!hostElement.current) {
      return 0;
    }

    const tempDiv: HTMLDivElement = document.createElement('div');
    tempDiv.style.height = '1em';
    hostElement.current.appendChild(tempDiv);
    const size: number = tempDiv.offsetHeight;
    hostElement.current.removeChild(tempDiv);
    return size;
  }, []);

  const innerDimensions = useCallback((): { x: number; y: number } => {
    if (!outerDimensions) {
      return { x: 0, y: 0 };
    }
    return {
      x: outerDimensions.x - leftMargin - axisYLegendHeight,
      y: outerDimensions.y - descriptionHeight - axisXLegendHeight
    };
  }, [ outerDimensions ]);

  // position of legend for Y axis
  const axisYLegendPositions = useCallback((): { x: number; y: number } => {
    return {
      x: (outerDimensions?.x || 0) - axisYLegendHeight,
      y: (outerDimensions?.y || 0 - axisXLegendHeight) / 2
    };
  }, [ outerDimensions ]);

  const processData = useCallback((rawData: Array<TimeDataPoint>): void => {
    if (!rawData) {
      return;
    }

    if (!rawData.length || !rawData.some(
      (point: TimeDataPoint): boolean => point.amount > 0
    )) {
      setInsufficientData(true);
      return;
    }

    setBarWidth(innerDimensions().x / rawData.length);

    setInsufficientData(false);
    // calculate size of main elements (top legend, axes and svg)
    if (!outerDimensions) {
      setOuterDimensions(resetDimensions());
    }
    setPixelValueRatio(innerDimensions().y / Math.max(...rawData.map((point: TimeDataPoint): number => point.amount)));
  }, [ outerDimensions, resetDimensions, innerDimensions ]);

  useEffect((): void => {
    if (!emSize) {
      setEmSize(calculateEmSize());
    }
  }, [ emSize, calculateEmSize ]);

  useEffect((): void => {
    processData(props.results);
  }, [ processData, props.results ]);

  return (
    <div ref={ hostElement } className="chart-container" style={ { '--charter-timeline-colour': props.colour.value } as CSSProperties } onMouseLeave={ (): void => setHoveredIndex(-1) }>
      { insufficientData && <h1 id="insufficient-data">Insufficient datapoints to display chart</h1> }
      { !insufficientData && !!props.results?.length && (
        <svg
          viewBox={ '0 0 ' + (outerDimensions?.x || 0) + ' ' + (outerDimensions?.y || 0) }
          width="100%"
          height="100%"
        >
          <text className="description" x={ 50 + '%' } y="16">{ props.description }</text>
          <text
            className="legend"
            x={ axisYLegendPositions().x }
            y={ axisYLegendPositions().y + emSize }
            transform={ `rotate(-90, ${ axisYLegendPositions().x } ${ axisYLegendPositions().y })` }
          >
            { props.unit[1] }
          </text>

          { barWidth > 5 &&
            (
              <g>
                { props.results.map((point: TimeDataPoint, dataPointIndex: number): JSX.Element => (
                  <g key={ point.key.toString() } onMouseOver={ (): void => setHoveredIndex(dataPointIndex) }>
                    <rect
                      key={ 'bar-' + dataPointIndex }
                      className={ `bar-background ${ hoveredIndex === dataPointIndex ? 'hovered' : '' }` }
                      x={ leftMargin + dataPointIndex * barWidth }
                      y={ descriptionHeight }
                      width={ barWidth - gap }
                      height={ innerDimensions().y }
                    />
                    <rect
                      key={ 'bar-fill-' + dataPointIndex }
                      className="bar-fill"
                      x={ leftMargin + dataPointIndex * barWidth }
                      y={ descriptionHeight + innerDimensions().y - point.amount * pixelValueRatio }
                      width={ barWidth - gap }
                      height={ point.amount * pixelValueRatio }
                    />
                    <text
                      className={ `label ${ !!props.shortDateFormat?.day && point.key.getDay() === 0 ? 'sunday' : '' }` }
                      x={
                        leftMargin +
                        (dataPointIndex + 0.5) * barWidth - 0.5 * gap
                      }
                      y={ descriptionHeight + innerDimensions().y + emSize }
                    >
                      { new Intl.DateTimeFormat(props.locale ?? 'en-IE', props.shortDateFormat ?? shortFormat).format(point.key) }
                    </text>
                  </g>
                )) }
              </g>
            ) }
        </svg>
      ) }

      { hoveredIndex > -1 && (
        <div
          className="tooltip-wrapper"
          style={ {
            left: leftMargin + (hoveredIndex + 0.5) * (innerDimensions().x / props.results.length) - 0.5 * gap + 'px',
            top: innerDimensions().y / 2 + 'px',
            transform: 'translateX(-50%)'
          } }
        >
          <Tooltip
            name={ new Intl.DateTimeFormat(props.locale ?? 'en-IE', props.longDateFormat ?? longFormat).format(props.results[hoveredIndex].key) }
            amounts={ [
              [ '', '' ],
              [ props.results[hoveredIndex].amount, props.results[hoveredIndex].amount > 1 ? props.unit[1] : props.unit[0] ]
            ] }
          />
        </div>
      ) }
      { !props.results && <Spinner /> }
    </div>
  );
}
