import { defaultBrand, type Brand } from '../../types/brand';
import type { ColourRange } from '../../types/colour-range';
import { Spinner } from '../Spinner/Spinner';
import './Counter.scss';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type JSX } from 'react';

export interface CounterProps {
  results: number;
  description: string;
  colours?: Array<ColourRange>;
}

export function Counter(props: CounterProps): JSX.Element {
  const [ fontSize, setFontSize ] = useState(1);
  const [ fontColour, setFontColour ] = useState<Brand>(defaultBrand);
  const hostElement = useRef<HTMLDivElement>(null);
  const textElement = useRef<HTMLDivElement>(null);

  useLayoutEffect((): void => {
    setFontSize(
      Math.min(
        // vertical minimum in rem
        ((hostElement.current?.getBoundingClientRect().height || 0) - (textElement.current?.getBoundingClientRect().height || 0)) / 10,
        // horizontal minimum in rem
        (hostElement.current?.getBoundingClientRect().width || 0) / ((props.results || 0).toString().length) / 7
      )
    );
  }, [ props.results ]);

  useEffect((): void => {
    let colour: Brand = props.colours?.[0].colour ?? defaultBrand;
    if (!!props.colours) {
      [ ...props.colours ].reverse().forEach(
        (element: ColourRange): void => {
          if (props.results < element.threshold) {
            colour = element.colour;
          }
        }
      );
    }
    setFontColour(colour);
  }, [ props.colours, props.results, props.description ]);

  return (
    <div ref={ hostElement } className="counter-container" style={ { '--charter-counter-colour': fontColour.value } as CSSProperties }>
      <div ref={ textElement } className="description">{ props.description }</div>
      <div
        className="body"
        style={ { fontSize: `${ fontSize }rem` } }
      >
        { props.results !== 0 && !props.results ? <Spinner /> : props.results.toLocaleString() }
      </div>
    </div>
  );
}
