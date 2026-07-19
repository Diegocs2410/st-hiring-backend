import { Knex } from 'knex'
import { Event } from '../entity/event'

export interface EventsQuery {
	page: number
	limit: number
	q?: string
}

export interface EventsPage {
	items: Event[]
	total: number
}

export interface EventDAL {
	getEventsPage (query: EventsQuery): Promise<EventsPage>
}

export const createEventDAL = (knex: Knex): EventDAL => {
	const applySearch = <T extends Knex.QueryBuilder>(builder: T, q?: string): T => {
		const term = q?.trim()
		if (!term) {
			return builder
		}

		const pattern = `%${term}%`
		return builder.where((qb) => {
			qb.whereILike('name', pattern)
				.orWhereILike('location', pattern)
				.orWhereILike('description', pattern)
		}) as T
	}

	return {
		async getEventsPage ({ page, limit, q }): Promise<EventsPage> {
			const offset = (page - 1) * limit

			const itemsQuery = applySearch(
				knex<Event>('events').select('*'),
				q,
			)
				.orderBy('date', 'asc')
				.limit(limit)
				.offset(offset)

			const countQuery = applySearch(
				knex('events').count<{ count: string | number }[]>({ count: '*' }),
				q,
			).first()

			const [items, countRow] = await Promise.all([itemsQuery, countQuery])
			const total = Number(countRow?.count ?? 0)

			return {
				items,
				total,
			}
		},
	}
}
