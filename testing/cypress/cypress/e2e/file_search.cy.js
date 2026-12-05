describe('TC_06: File Search Testing - Cypress', () => {
  const testEmail = 'testuser@driveea.com';
  const testPassword = 'Password123!';

  beforeEach(() => {
    cy.viewport(1440, 900);
  });

  it('should display matching file and hide unrelated files when searching', () => {
    const ts = Date.now();
    const matchFile = `cypress-match-${ts}.txt`;
    const otherFile = `cypress-other-${ts}.txt`;

    cy.visit('/login');

    cy.get('[data-testid="login-email"]').type(testEmail);
    cy.get('[data-testid="login-password"]').type(testPassword);
    cy.get('[data-testid="login-submit"]').click();

    cy.url().should('include', '/dashboard');
    cy.get('[data-testid="dashboard-page"]').should('be.visible');

    // Navigate to My Drive
    cy.get('[data-testid="nav-my-drive"]').should('be.visible').click();
    cy.url().should('include', '/my-drive');
    cy.get('[data-testid="my-drive-page"]').should('be.visible');

    // Upload two unique test files
    cy.get('[data-testid="file-upload-input"]').selectFile(
      {
        contents: Cypress.Buffer.from('Cypress matching file content'),
        fileName: matchFile,
        mimeType: 'text/plain',
      },
      { force: true }
    );
    cy.get(`[data-testid="file-item"][data-filename="${matchFile}"]`).should('be.visible');

    cy.get('[data-testid="file-upload-input"]').selectFile(
      {
        contents: Cypress.Buffer.from('Cypress unrelated file content'),
        fileName: otherFile,
        mimeType: 'text/plain',
      },
      { force: true }
    );
    cy.get(`[data-testid="file-item"][data-filename="${otherFile}"]`).should('be.visible');

    // Search for the matching filename
    cy.get('[data-testid="search-input"]').clear().type(matchFile);

    // Verify matching file appears and unrelated file does not
    cy.get(`[data-testid="file-item"][data-filename="${matchFile}"]`).should('be.visible');
    cy.get(`[data-testid="file-item"][data-filename="${otherFile}"]`).should('not.exist');

    // Clear search and clean up both test files
    cy.get('[data-testid="search-input"]').clear();

    cy.get(`[data-testid="file-item"][data-filename="${matchFile}"]`)
      .find('[data-testid="delete-file-btn"]')
      .click();
    cy.get('[data-testid="confirm-delete-btn"]').click();
    cy.get(`[data-testid="file-item"][data-filename="${matchFile}"]`).should('not.exist');

    cy.get(`[data-testid="file-item"][data-filename="${otherFile}"]`)
      .find('[data-testid="delete-file-btn"]')
      .click();
    cy.get('[data-testid="confirm-delete-btn"]').click();
    cy.get(`[data-testid="file-item"][data-filename="${otherFile}"]`).should('not.exist');
  });
});
