
function logging(logInfo) {
  return cy.task("log:logger",logInfo)
};
export { logging }
