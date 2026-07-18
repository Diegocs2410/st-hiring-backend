import { DEFAULT_SETTINGS, isSettings } from '../entity/settings'

describe('isSettings', () => {
	it('accepts a valid settings object', () => {
		expect(isSettings(DEFAULT_SETTINGS)).toBe(true)
	})

	it('rejects null and non-objects', () => {
		expect(isSettings(null)).toBe(false)
		expect(isSettings('settings')).toBe(false)
		expect(isSettings(42)).toBe(false)
	})

	it('rejects missing required fields', () => {
		expect(isSettings({ ...DEFAULT_SETTINGS, siteName: '' })).toBe(false)
		expect(isSettings({ ...DEFAULT_SETTINGS, supportEmail: '' })).toBe(false)
		expect(isSettings({ ...DEFAULT_SETTINGS, defaultCurrency: 'MXN' })).toBe(false)
		expect(isSettings({ ...DEFAULT_SETTINGS, maxTicketsPerOrder: 0 })).toBe(false)
	})

	it('rejects invalid nested objects', () => {
		expect(
			isSettings({
				...DEFAULT_SETTINGS,
				paymentMethods: { cash: true, creditCard: true },
			}),
		).toBe(false)

		expect(
			isSettings({
				...DEFAULT_SETTINGS,
				ticketDisplay: { showAvailableCount: true },
			}),
		).toBe(false)
	})
})
