import type { JSX, PointerEvent } from 'react';
import './Tooltip.scss';

interface TooltipProps {
  name: string;
  amounts: Array<[string | number, string]>;
}

export function Tooltip(props: TooltipProps): JSX.Element {
  return (
    <div
      className="tooltip"
      onPointerDown={ (e: PointerEvent<HTMLDivElement>): void => e.stopPropagation() }
      onClick={ (e: PointerEvent<HTMLDivElement>): void => e.stopPropagation() }
    >
      <div>
        <b>
          { props.name }
          :
        </b>
      </div>
      <table>
        <tbody>
          { props.amounts.map(
            (amount: [string | number, string]): JSX.Element => (
              <tr key={ `${ props.name }-${ amount[1] }` }>
                <td align="right">{ amount[0].toLocaleString() }</td>
                <td align="left">{ amount[1].toLocaleString() }</td>
              </tr>
            )
          ) }
        </tbody>
      </table>
    </div>
  );
}
