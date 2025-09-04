// Logging Middleware as required by the assessment
class Logger {
  constructor() {
    this.logs = [];
    this.logToConsole = true;
    this.logToStorage = true;
  }

  log(level, message, data = {}) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level: level.toUpperCase(),
      message,
      data,
      id: this.generateLogId(),
    };

    this.logs.push(logEntry);

    if (this.logToConsole) {
      const consoleMethod = level === 'error' ? 'error' : level === 'warning' ? 'warn' : 'log';
      console[consoleMethod](`[${timestamp}] ${level.toUpperCase()}: ${message}`, data);
    }

    if (this.logToStorage) {
      this.saveToStorage(logEntry);
    }

    return logEntry;
  }

  info(message, data = {}) {
    return this.log('info', message, data);
  }

  warning(message, data = {}) {
    return this.log('warning', message, data);
  }

  error(message, error = {}) {
    const errorData = error instanceof Error 
      ? { message: error.message, stack: error.stack }
      : error;
    return this.log('error', message, errorData);
  }

  debug(message, data = {}) {
    return this.log('debug', message, data);
  }

  generateLogId() {
    return `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  saveToStorage(logEntry) {
    try {
      const existingLogs = JSON.parse(localStorage.getItem('applicationLogs') || '[]');
      existingLogs.push(logEntry);
      
      // Keep only last 1000 logs to prevent storage overflow
      if (existingLogs.length > 1000) {
        existingLogs.splice(0, existingLogs.length - 1000);
      }
      
      localStorage.setItem('applicationLogs', JSON.stringify(existingLogs));
    } catch (error) {
      console.error('Failed to save log to storage:', error);
    }
  }

  getLogs(level = null) {
    if (level) {
      return this.logs.filter(log => log.level === level.toUpperCase());
    }
    return this.logs;
  }

  clearLogs() {
    this.logs = [];
    localStorage.removeItem('applicationLogs');
  }
}

// Create singleton instance
const logger = new Logger();

// Export logging functions
export const logInfo = (message, data) => logger.info(message, data);
export const logWarning = (message, data) => logger.warning(message, data);
export const logError = (message, error) => logger.error(message, error);
export const logDebug = (message, data) => logger.debug(message, data);
export const getLogs = (level) => logger.getLogs(level);
export const clearLogs = () => logger.clearLogs();

export default logger;