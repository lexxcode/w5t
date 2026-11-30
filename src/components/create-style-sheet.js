export const createStyleSheet = (cssText) => {
    const styleSheet = new CSSStyleSheet()
    styleSheet.replaceSync(cssText)
    return styleSheet
}
