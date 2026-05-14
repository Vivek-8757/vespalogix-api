"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.httpLogStream = exports.logger = void 0;
const winston_1 = __importDefault(require("winston"));
const winston_daily_rotate_file_1 = __importDefault(require("winston-daily-rotate-file"));
const path_1 = __importDefault(require("path"));
const config_1 = require("../config/config");
const { combine, timestamp, printf, colorize, errors, json } = winston_1.default.format;
const consoleFormat = printf(({ level, message, timestamp: ts, stack }) => {
    return `${ts} [${level}]: ${stack || message}`;
});
const makeRotatingFile = (level, filename) => new winston_daily_rotate_file_1.default({
    level,
    filename: path_1.default.join(config_1.config.log.dir, filename),
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxSize: '20m',
    maxFiles: '30d',
    format: combine(timestamp(), errors({ stack: true }), json()),
});
exports.logger = winston_1.default.createLogger({
    level: config_1.config.log.level,
    defaultMeta: { service: 'vespalogix-api' },
    transports: [
        new winston_1.default.transports.Console({
            format: combine(colorize({ all: true }), timestamp({ format: 'HH:mm:ss' }), errors({ stack: true }), consoleFormat),
        }),
        makeRotatingFile('info', '%DATE%-combined.log'),
        makeRotatingFile('error', '%DATE%-error.log'),
    ],
    exceptionHandlers: [
        makeRotatingFile('error', '%DATE%-exceptions.log'),
    ],
    rejectionHandlers: [
        makeRotatingFile('error', '%DATE%-rejections.log'),
    ],
});
exports.httpLogStream = {
    write: (message) => exports.logger.http(message.trim()),
};
//# sourceMappingURL=logger.js.map