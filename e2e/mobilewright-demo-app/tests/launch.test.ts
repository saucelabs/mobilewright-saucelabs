import { expect, test } from '@mobilewright/test';

const PLAYGROUND = 'com.mobilenext.playground';

// The app's Launch Info screen lists what it was launched with.
test('launchApp passes args and env to the app', async ({ device, screen, platform }) => {
  const expectArg = async (key: string, index: number, value: string) => {
    if (platform === 'android') {
      await expect(screen.getByText(`extra.${key} = ${value} (String)`)).toBeVisible();
    } else {
      await expect(screen.getByText(`arg[${index}] = -${key}`)).toBeVisible();
      await expect(screen.getByText(`arg[${index + 1}] = ${value}`)).toBeVisible();
    }
  };
  const special = 'it\'s "50%" $HOME & é 日本';

  await device.terminateApp(PLAYGROUND);
  await device.launchApp(PLAYGROUND, { args: { featureX: 'on', special }, env: { LOG_LEVEL: 'debug' } });
  await screen.getByText('Launch Info').tap();
  await expectArg('featureX', 0, 'on');
  await expectArg('special', 2, special);
  if (platform === 'ios') {
    const logLevel = screen.getByText('env.LOG_LEVEL = debug');
    await logLevel.scrollIntoViewIfNeeded();
    await expect(logLevel).toBeVisible();
  }

  // Stopped first, the app starts with the new values.
  await device.terminateApp(PLAYGROUND);
  await device.launchApp(PLAYGROUND, { args: { featureX: 'off' } });
  await screen.getByText('Launch Info').tap();
  await expectArg('featureX', 0, 'off');
});
