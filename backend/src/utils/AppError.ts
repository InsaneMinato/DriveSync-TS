class AppError extends Error {
    status: number;
    constructor(message: any, status = 400) {
        super(message);
        this.status = status;
    }
}
export default AppError;