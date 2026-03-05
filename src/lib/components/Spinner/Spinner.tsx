import type { JSX } from 'react';
import spinner from './spinner.gif?url';
import './Spinner.scss';

export function Spinner(): JSX.Element {
  return <div className="spinner"><img src={ spinner } /></div>;
}
