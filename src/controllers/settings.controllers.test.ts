import { createGetSettingsController } from './get-settings'
import { createPostSettingsController } from './post-settings'
import { DEFAULT_SETTINGS } from '../entity/settings'

const createMockResponse = () => {
	const res = {
		statusCode: 200,
		body: undefined as unknown,
		status (code: number) {
			this.statusCode = code
			return this
		},
		json (payload: unknown) {
			this.body = payload
			return this
		},
	}

	return res
}

describe('settings controllers', () => {
	it('GET returns settings from the DAL', async () => {
		const settingsDAL = {
			getSettings: jest.fn().mockResolvedValue(DEFAULT_SETTINGS),
			upsertSettings: jest.fn(),
		}

		const controller = createGetSettingsController({ settingsDAL })
		const res = createMockResponse()

		await controller({} as never, res as never, jest.fn())

		expect(settingsDAL.getSettings).toHaveBeenCalled()
		expect(res.body).toEqual(DEFAULT_SETTINGS)
	})

	it('POST rejects invalid payloads with 400', async () => {
		const settingsDAL = {
			getSettings: jest.fn(),
			upsertSettings: jest.fn(),
		}

		const controller = createPostSettingsController({ settingsDAL })
		const res = createMockResponse()

		await controller({ body: { siteName: '' } } as never, res as never, jest.fn())

		expect(res.statusCode).toBe(400)
		expect(res.body).toEqual({ error: 'Invalid settings payload' })
		expect(settingsDAL.upsertSettings).not.toHaveBeenCalled()
	})

	it('POST upserts valid payloads', async () => {
		const settingsDAL = {
			getSettings: jest.fn(),
			upsertSettings: jest.fn().mockResolvedValue(DEFAULT_SETTINGS),
		}

		const controller = createPostSettingsController({ settingsDAL })
		const res = createMockResponse()

		await controller({ body: DEFAULT_SETTINGS } as never, res as never, jest.fn())

		expect(settingsDAL.upsertSettings).toHaveBeenCalledWith(DEFAULT_SETTINGS)
		expect(res.body).toEqual(DEFAULT_SETTINGS)
	})
})
