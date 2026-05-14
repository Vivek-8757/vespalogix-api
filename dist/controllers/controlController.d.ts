import { Request, Response, NextFunction } from 'express';
export declare function startRobot(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function stopRobot(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function emergencyStop(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function forkliftUp(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function forkliftDown(req: Request, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=controlController.d.ts.map