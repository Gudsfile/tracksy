/** Structured details for app-owned upload error messages. */
export class InvalidExportError extends Error {
    override readonly name = 'InvalidExportError'

    constructor(
        readonly provider: string,
        readonly fileName: string,
        readonly missingFields: readonly string[] = []
    ) {
        super('Invalid streaming export shape')
    }
}
