import { Request, Response } from 'express'
import { SettingsDAL } from '../dal/settings.dal'
import { asyncHandler } from './async-handler'

export const createGetSettingsController = ({
	settingsDAL,
}: {
	settingsDAL: SettingsDAL
}) => asyncHandler(async (_req: Request, res: Response) => {
	const settings = await settingsDAL.getSettings()
	res.json(settings)
})
