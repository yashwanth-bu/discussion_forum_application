// Content Security Policy (CSP)
// CSP is an additional browser security layer.
// It restricts which resources and scripts the browser can execute.

const helmetOptions = {
    contentSecurityPolicy: {
        directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        frameAncestors: ["'none'"],
        formAction: ["'self'"],
        },
    },
}

export default helmetOptions