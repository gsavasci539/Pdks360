describe('Attendance Flow', () => {
  beforeAll(async () => {
    await device.launchApp({ newInstance: true });
    
    // Login first
    await element(by.id('email-input')).typeText('admin@example.com');
    await element(by.id('password-input')).typeText('GURkan5391.');
    await element(by.id('login-button')).tap();
    
    // Wait for tabs screen
    await waitFor(element(by.id('tabs-screen')))
      .toBeVisible()
      .withTimeout(10000);
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should display attendance screen', async () => {
    await element(by.id('attendance-tab')).tap();
    
    await expect(element(by.id('attendance-screen'))).toBeVisible();
  });

  it('should show current date in header', async () => {
    await element(by.id('attendance-tab')).tap();
    
    await expect(element(by.id('attendance-date'))).toBeVisible();
  });

  it('should show check-in and check-out buttons', async () => {
    await element(by.id('attendance-tab')).tap();
    
    await expect(element(by.id('check-in-button'))).toBeVisible();
    await expect(element(by.id('check-out-button'))).toBeVisible();
  });

  it('should check-in successfully with location', async () => {
    await element(by.id('attendance-tab')).tap();
    
    // Grant location permission if needed
    try {
      await waitFor(element(by.text('Allow')))
        .toBeVisible()
        .withTimeout(3000);
      await element(by.text('Allow')).tap();
    } catch (error) {
      // Permission already granted or not needed
    }
    
    await element(by.id('check-in-button')).tap();
    
    // Wait for success message
    await waitFor(element(by.text('Giriş başarıyla kaydedildi')))
      .toBeVisible()
      .withTimeout(10000);
  });

  it('should check-out successfully after check-in', async () => {
    await element(by.id('attendance-tab')).tap();
    
    // Check-in first
    await element(by.id('check-in-button')).tap();
    await waitFor(element(by.text('Giriş başarıyla kaydedildi')))
      .toBeVisible()
      .withTimeout(10000);
    
    // Check-out
    await element(by.id('check-out-button')).tap();
    
    await waitFor(element(by.text('Çıkış başarıyla kaydedildi')))
      .toBeVisible()
      .withTimeout(10000);
  });

  it('should navigate to QR scan screen', async () => {
    await element(by.id('attendance-tab')).tap();
    await element(by.id('qr-scan-button')).tap();
    
    await expect(element(by.id('qr-scan-screen'))).toBeVisible();
  });

  it('should show location information', async () => {
    await element(by.id('attendance-tab')).tap();
    
    // Wait for location to be detected
    await waitFor(element(by.id('location-info')))
      .toBeVisible()
      .withTimeout(5000);
  });

  it('should filter attendance by time period', async () => {
    await element(by.id('attendance-tab')).tap();
    
    // Test different filters
    await element(by.id('filter-today')).tap();
    await expect(element(by.id('filter-today'))).toHaveLabel('Bugün');
    
    await element(by.id('filter-week')).tap();
    await expect(element(by.id('filter-week'))).toHaveLabel('Bu Hafta');
    
    await element(by.id('filter-month')).tap();
    await expect(element(by.id('filter-month'))).toHaveLabel('Bu Ay');
    
    await element(by.id('filter-year')).tap();
    await expect(element(by.id('filter-year'))).toHaveLabel('Bu Yıl');
  });

  it('should show attendance history', async () => {
    await element(by.id('attendance-tab')).tap();
    
    await expect(element(by.id('attendance-history'))).toBeVisible();
  });

  it('should show today\'s status', async () => {
    await element(by.id('attendance-tab')).tap();
    
    await expect(element(by.id('today-status'))).toBeVisible();
    await expect(element(by.id('check-in-time'))).toBeVisible();
    await expect(element(by.id('check-out-time'))).toBeVisible();
  });

  it('should disable check-in button after check-in', async () => {
    await element(by.id('attendance-tab')).tap();
    
    // Check-in
    await element(by.id('check-in-button')).tap();
    await waitFor(element(by.text('Giriş başarıyla kaydedildi')))
      .toBeVisible()
      .withTimeout(10000);
    
    // Check if button is disabled
    await expect(element(by.id('check-in-button'))).not.toBeEnabled();
  });

  it('should disable check-out button before check-in', async () => {
    await element(by.id('attendance-tab')).tap();
    
    // Check-out should be disabled before check-in
    await expect(element(by.id('check-out-button'))).not.toBeEnabled();
  });
});
