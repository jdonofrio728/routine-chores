"""Constants for the Routine Chores integration."""

DOMAIN = "routine_chores"

# What kind of config entry this is.
CONF_TYPE = "type"
TYPE_PERSON = "person"
TYPE_SENSOR = "all_done_sensor"
TYPE_SHARED = "shared_chores"

# Coin ledger services.
SERVICE_ADD_COINS = "add_coins"
SERVICE_SPEND_COINS = "spend_coins"
SERVICE_BACKFILL_DAILY_BONUS = "backfill_daily_bonus"
SERVICE_RESET_MISSED_DAYS = "reset_missed_days"
SERVICE_CREATE_TODO = "create_todo"
SERVICE_SET_TODO_COINS = "set_todo_coins"
SERVICE_CREATE_SHARED_TODO = "create_shared_todo"
SERVICE_SET_SHARED_TODO_COINS = "set_shared_todo_coins"
SERVICE_CLAIM_SHARED_TODO = "claim_shared_todo"

# Shared runtime data keys.
DATA_COIN_LEDGER = "coin_ledger"
DATA_MISSED_DAY_STORE = "missed_day_store"
DATA_TODO_REWARD_STORE = "todo_reward_store"
DATA_TODO_REWARD_LOCKS = "todo_reward_locks"

# One fixed coin for a completed chore day.
DAILY_BONUS_COINS = 1

# Shared fields.
CONF_NAME = "name"
CONF_DAYS = "days"
CONF_TIME_OF_DAY = "time_of_day"

# Each chore belongs to exactly one dashboard time-of-day group.
TIME_OF_DAY_MORNING = "morning"
TIME_OF_DAY_EVENING = "evening"
TIME_OF_DAY_ALL_DAY = "all_day"
TIME_OF_DAY_VALUES = (
    TIME_OF_DAY_MORNING,
    TIME_OF_DAY_EVENING,
    TIME_OF_DAY_ALL_DAY,
)

# Person entry fields.
CONF_PERSON_ID = "person_id"  # person registry unique_id, stable across renames
CONF_CHORES = "chores"  # list of {"id", "name", "days", "time_of_day"}
CONF_TODO_ENTITY = "todo_entity"  # optional linked Home Assistant todo entity

# Chore fields (also used in flows).
CONF_CHORE_ID = "id"
CONF_CHORE_NAME = "chore_name"  # flow-only field for the optional first chore
CONF_CHORES_TO_REMOVE = "chores_to_remove"  # options-flow remove step

# Weekday keys, indexed to match datetime.weekday() (Monday = 0).
WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
