/** Error con código HTTP, para que el manejador central lo traduzca en respuesta. */
export class HttpError extends Error {
  constructor(status, message, detalles) {
    super(message)
    this.status = status
    this.detalles = detalles
  }
}
