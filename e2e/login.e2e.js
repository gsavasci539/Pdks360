describe('Login Flow', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should display login screen', async () => {
    await expect(element(by.id('login-screen'))).toBeVisible();
  });

  it('should show error when email is empty', async () => {
    await element(by.id('password-input')).typeText('GURkan5391.');
    await element(by.id('login-button')).tap();
    
    await expect(element(by.text('Lütfen e-posta ve şifre giriniz'))).toBeVisible();
  });

  it('should show error when password is empty', async () => {
    await element(by.id('email-input')).typeText('admin@example.com');
    await element(by.id('login-button')).tap();
    
    await expect(element(by.text('Lütfen e-posta ve şifre giriniz'))).toBeVisible();
  });

  it('should login successfully with valid credentials', async () => {
    await element(by.id('email-input')).typeText('admin@example.com');
    await element(by.id('password-input')).typeText('GURkan5391.');
    await element(by.id('login-button')).tap();
    
    // Wait for navigation to tabs
    await waitFor(element(by.id('tabs-screen')))
      .toBeVisible()
      .withTimeout(10000);
  });

  it('should show error with invalid credentials', async () => {
    await element(by.id('email-input')).typeText('invalid@example.com');
    await element(by.id('password-input')).typeText('wrongpassword');
    await element(by.id('login-button')).tap();
    
    await waitFor(element(by.text('Giriş başarısız')))
      .toBeVisible()
      .withTimeout(5000);
  });

  it('should navigate to forgot password screen', async () => {
    await element(by.id('forgot-password-link')).tap();
    
    await expect(element(by.id('forgot-password-screen'))).toBeVisible();
  });

  it('should navigate to register screen', async () => {
    await element(by.id('register-link')).tap();
    
    await expect(element(by.id('register-screen'))).toBeVisible();
  });

  it('should remember email when remember me is checked', async () => {
    await element(by.id('email-input')).typeText('admin@example.com');
    await element(by.id('password-input')).typeText('GURkan5391.');
    await element(by.id('remember-me-checkbox')).tap();
    await element(by.id('login-button')).tap();
    
    // Logout
    await element(by.id('profile-tab')).tap();
    await element(by.id('logout-button')).tap();
    
    // Check if email is remembered
    await expect(element(by.id('email-input'))).toHaveText('admin@example.com');
  });
});
