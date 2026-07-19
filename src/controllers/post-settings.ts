import { Request, Response } from 'express'
import { SettingsDAL } from '../dal/settings.dal'
import { isSettings } from '../entity/settings'
import { asyncHandler } from './async-handler'

export const createPostSettingsController = ({
	settingsDAL,
}: {
	settingsDAL: SettingsDAL
}) => asyncHandler(async (req: Request, res: Response) => {
	if (!isSettings(req.body)) {
		res.status(400).json({
			error: 'Invalid settings payload',
		})
		return
	}

	const settings = await settingsDAL.upsertSettings(req.body)
	res.json(settings)
})
