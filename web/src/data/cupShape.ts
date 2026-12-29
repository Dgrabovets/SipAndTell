/** Inner radius of the bowl in the drawing: tea at 10 out of 10 comes up to it. */
export const BOWL = 24.5
/** The bowl narrows down, so even a score of 1 is a visible puddle. */
export const PUDDLE = 7

/** Radius of the tea seen from above: the higher the score, the fuller the cup. */
export const teaRadius = (score: number) => PUDDLE + ((BOWL - PUDDLE) * score) / 10
