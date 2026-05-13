export interface DeviceInfo {
  type?: string;
  model?: string;
  vendor?: string;
  browser?: {
    name?: string;
    version?: string;
  };
  os?: {
    name?: string;
    version?: string;
  };
}
