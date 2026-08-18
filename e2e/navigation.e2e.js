describe('Navigation Flow', () => {
  beforeAll(async () => {
    await device.launchApp({ newInstance: true });
    
    // Login first
    await element(by.id('email-input')).typeText('admin@example.com');
    await element(by.id('password-input')).typeText('GURkan5391.');
    await element(by.id('login-button')).tap();
    
    // Wait for tabs screen
    await waitFor(element(by.text('Anasayfa')))
      .toBeVisible()
      .withTimeout(10000);
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should display all tab navigation items', async () => {
    await expect(element(by.text('Anasayfa'))).toBeVisible();
    await expect(element(by.text('Devam'))).toBeVisible();
    await expect(element(by.text('Çalışan'))).toBeVisible();
    await expect(element(by.text('İzin'))).toBeVisible();
    await expect(element(by.text('Profil'))).toBeVisible();
    await expect(element(by.text('Diğer'))).toBeVisible();
  });

  it('should navigate to home tab', async () => {
    await element(by.text('Anasayfa')).tap();
    
    await expect(element(by.id('home-screen'))).toBeVisible();
  });

  it('should navigate to attendance tab', async () => {
    await element(by.text('Devam')).tap();
    
    await expect(element(by.id('attendance-screen'))).toBeVisible();
  });

  it('should navigate to employees tab', async () => {
    await element(by.text('Çalışan')).tap();
    
    await expect(element(by.id('employees-screen'))).toBeVisible();
  });

  it('should navigate to leave tab', async () => {
    await element(by.text('İzin')).tap();
    
    await expect(element(by.id('leave-screen'))).toBeVisible();
  });

  it('should navigate to profile tab', async () => {
    await element(by.text('Profil')).tap();
    
    await expect(element(by.id('profile-screen'))).toBeVisible();
  });

  it('should navigate to other tab', async () => {
    await element(by.text('Diğer')).tap();
    
    await expect(element(by.id('other-screen'))).toBeVisible();
  });

  it('should navigate to admin screen from other tab', async () => {
    await element(by.text('Diğer')).tap();
    await element(by.id('admin-link')).tap();
    
    await expect(element(by.id('admin-screen'))).toBeVisible();
  });

  it('should navigate back using back button', async () => {
    await element(by.text('Diğer')).tap();
    await element(by.id('admin-link')).tap();
    
    await device.pressBack();
    
    await expect(element(by.id('other-screen'))).toBeVisible();
  });

  it('should navigate to employee detail screen', async () => {
    await element(by.text('Çalışan')).tap();
    await element(by.id('first-employee-item')).tap();
    
    await expect(element(by.id('employee-detail-screen'))).toBeVisible();
  });

  it('should navigate to leave detail screen', async () => {
    await element(by.text('İzin')).tap();
    await element(by.id('first-leave-item')).tap();
    
    await expect(element(by.id('leave-detail-screen'))).toBeVisible();
  });

  it('should navigate to QR scan screen from attendance', async () => {
    await element(by.text('Devam')).tap();
    await element(by.id('qr-scan-button')).tap();
    
    await expect(element(by.id('qr-scan-screen'))).toBeVisible();
  });

  it('should maintain tab state when navigating back', async () => {
    await element(by.text('Devam')).tap();
    await element(by.id('qr-scan-button')).tap();
    await device.pressBack();
    
    await expect(element(by.id('attendance-screen'))).toBeVisible();
    await expect(element(by.text('Devam'))).toBeVisible();
  });

  it('should navigate to settings from profile', async () => {
    await element(by.text('Profil')).tap();
    await element(by.id('settings-link')).tap();
    
    await expect(element(by.id('settings-screen'))).toBeVisible();
  });

  it('should logout and navigate to login screen', async () => {
    await element(by.text('Profil')).tap();
    await element(by.id('logout-button')).tap();
    
    await expect(element(by.id('login-screen'))).toBeVisible();
  });
});
