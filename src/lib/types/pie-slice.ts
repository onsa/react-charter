export class PieSlice {
  public constructor(
    public name: string,
    public amount: number,
    public percent: number,
    public textPosition: [number, number],
    public path: string
  ) { }
}
