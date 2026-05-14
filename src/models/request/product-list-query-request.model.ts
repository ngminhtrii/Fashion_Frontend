export type ProductListQueryParams = Record<
  string,
  | string
  | number
  | boolean
  | undefined
  | ReadonlyArray<string | number | boolean>
>;
