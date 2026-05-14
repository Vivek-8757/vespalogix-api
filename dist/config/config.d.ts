export declare const config: {
    readonly env: string;
    readonly port: number;
    readonly aws: {
        readonly region: string;
        readonly accessKeyId: string;
        readonly secretAccessKey: string;
        readonly dynamoTable: string;
        readonly endpoint: string;
    };
    readonly auth: {
        readonly jwtSecret: string;
        readonly jwtExpiry: string;
        readonly apiKey: string;
        readonly adminEmail: string;
        readonly adminPass: string;
    };
    readonly mqtt: {
        readonly brokerUrl: string;
        readonly clientId: string;
        readonly username: string;
        readonly password: string;
        readonly topics: {
            readonly data: "vespalogix/robot/data";
            readonly control: "vespalogix/robot/control";
            readonly alerts: "vespalogix/alerts";
        };
    };
    readonly cors: {
        readonly origin: string[];
    };
    readonly rateLimit: {
        readonly windowMs: number;
        readonly max: number;
    };
    readonly log: {
        readonly level: string;
        readonly dir: string;
    };
};
//# sourceMappingURL=config.d.ts.map