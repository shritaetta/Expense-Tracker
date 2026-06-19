import { boolean, numeric, pgTable, serial, varchar, integer } from "drizzle-orm/pg-core";

export const Budgets=pgTable('budgets',{
    
    name:varchar('name').notNull(),
    amount:varchar('amount').notNull(),
    icon:varchar('icon'),
    createdBy:varchar('createdBy').notNull(),
    id:serial('id').primaryKey()
})

export const Expenses=pgTable('expenses',{
    id:serial('id').primaryKey(),
    name:varchar('name').notNull(),
    amount:numeric('amount').notNull().default(0),
    budgetId:integer('budgetId').references(()=>Budgets.id),
    createdAt:varchar('createdAt').notNull()
    
})

export const SavingsGoals=pgTable('savings_goals',{
    id:serial('id').primaryKey(),
    name:varchar('name').notNull(),
    targetAmount:numeric('targetAmount').notNull(),
    savedAmount:numeric('savedAmount').notNull().default('0'),
    icon:varchar('icon').default('🎯'),
    targetDate:varchar('targetDate'),
    roundUpEnabled:boolean('roundUpEnabled').default(false),
    createdBy:varchar('createdBy').notNull(),
    createdAt:varchar('createdAt').notNull(),
})

export const GoalContributions=pgTable('goal_contributions',{
    id:serial('id').primaryKey(),
    goalId:integer('goalId').references(()=>SavingsGoals.id),
    amount:numeric('amount').notNull(),
    contributorName:varchar('contributorName').notNull().default('Me'),
    note:varchar('note'),
    createdAt:varchar('createdAt').notNull(),
})

