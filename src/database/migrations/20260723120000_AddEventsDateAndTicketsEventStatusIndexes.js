/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
	return knex.schema
		.alterTable('events', (table) => {
			table.index(['date'], 'events_date_index')
		})
		.alterTable('tickets', (table) => {
			table.index(['event_id', 'status'], 'tickets_event_id_status_index')
		})
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
	return knex.schema
		.alterTable('tickets', (table) => {
			table.dropIndex(['event_id', 'status'], 'tickets_event_id_status_index')
		})
		.alterTable('events', (table) => {
			table.dropIndex(['date'], 'events_date_index')
		})
}
