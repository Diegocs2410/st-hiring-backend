import { createSettingsDAL } from './settings.dal'
import { DEFAULT_SETTINGS, Settings } from '../entity/settings'

describe('createSettingsDAL', () => {
	const findOne = jest.fn()
	const updateOne = jest.fn()

	const db = {
		collection: jest.fn(() => ({
			findOne,
			updateOne,
		})),
	}

	beforeEach(() => {
		findOne.mockReset()
		updateOne.mockReset()
		db.collection.mockClear()
	})

	it('returns default settings when no document exists', async () => {
		findOne.mockResolvedValue(null)

		const dal = createSettingsDAL(db as never)
		const settings = await dal.getSettings()

		expect(settings).toEqual(DEFAULT_SETTINGS)
		expect(db.collection).toHaveBeenCalledWith('settings')
		expect(findOne).toHaveBeenCalledWith({ _id: 'app-settings' })
	})

	it('returns a deep clone of defaults so nested objects stay immutable', async () => {
		findOne.mockResolvedValue(null)

		const dal = createSettingsDAL(db as never)
		const settings = await dal.getSettings()

		settings.paymentMethods.cash = false
		settings.ticketDisplay.showSoldOut = false

		expect(DEFAULT_SETTINGS.paymentMethods.cash).toBe(true)
		expect(DEFAULT_SETTINGS.ticketDisplay.showSoldOut).toBe(true)
	})

	it('returns stored settings without the mongo id', async () => {
		const stored: Settings = {
			...DEFAULT_SETTINGS,
			siteName: 'Eventim Demo',
			maxTicketsPerOrder: 5,
		}

		findOne.mockResolvedValue({ _id: 'app-settings', ...stored })

		const dal = createSettingsDAL(db as never)
		const settings = await dal.getSettings()

		expect(settings).toEqual(stored)
		expect(settings).not.toHaveProperty('_id')
	})

	it('upserts settings and returns the payload', async () => {
		updateOne.mockResolvedValue({ acknowledged: true })

		const payload: Settings = {
			...DEFAULT_SETTINGS,
			siteName: 'Updated Site',
			enableEmailNotifications: false,
		}

		const dal = createSettingsDAL(db as never)
		const result = await dal.upsertSettings(payload)

		expect(result).toEqual(payload)
		expect(updateOne).toHaveBeenCalledWith(
			{ _id: 'app-settings' },
			{ $set: payload },
			{ upsert: true },
		)
	})
})
