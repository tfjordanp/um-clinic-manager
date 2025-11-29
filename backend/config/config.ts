
export const JWT_SECRET: string = process.env.JWT_SECRET || 'VjFaa1MyRnNjRWhXYlRGaFpIb3dPUT09';

// JWT expiration time (e.g., '1d', '7d', '2h')
export const JWT_EXPIRES_IN:number = parseInt(process.env.JWT_EXPIRES_IN as any) || 24 * 3600 * 1000;   //24 hrs
