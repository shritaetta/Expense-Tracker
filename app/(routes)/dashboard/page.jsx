"use client"
import { UserButton, useUser } from '@clerk/nextjs'
import React, { useEffect, useState } from 'react'
import Cardinfo from './_components/Cardinfo';
import { db } from '@/utils/dbConfig';
import { desc, eq, getTableColumns, sql } from 'drizzle-orm';
import { Budgets, Expenses, SavingsGoals } from '@/utils/schema';
import BarChartDashboard from './_components/BarChartDashboard';
import BudgetItem from './budgets/_components/BudgetItem';
import ExpenseListTable from './expenses/[id]/_components/ExpenseListTable';
import Link from 'next/link';
import { Target, ChevronRight, Sparkles } from 'lucide-react';

function Dashboard() {
  const {user}=useUser();

  const [budgetList, setBudgetList] = useState([]);
  const[expensesList,setExpenseslist]=useState([]);
  const [loading, setLoading] = useState(true);
  const [goalList, setGoalList] = useState([]);
  
    const getBudgetList = async () => {
      const email = user?.primaryEmailAddress?.emailAddress;
      if (!email) return;
  
      try {
        setLoading(true);
        const result = await db
          .select({
            ...getTableColumns(Budgets),
            totalSpend: sql`sum(${Expenses.amount})`.mapWith(Number),
            totalItem: sql`count(${Expenses.id})`.mapWith(Number),
          })
          .from(Budgets)
          .leftJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
          .where(eq(Budgets.createdBy, email))
          .groupBy(Budgets.id)
          .orderBy(desc(Budgets.id));
  
        setBudgetList(result);
        getAllExpenses();
        getGoals(email);
      } catch (error) {
        console.error("Failed to fetch budgets:", error);
      } finally {
        setLoading(false);
      }
    };

    const getGoals = async (email) => {
      try {
        const result = await db.select()
          .from(SavingsGoals)
          .where(eq(SavingsGoals.createdBy, email))
          .orderBy(desc(SavingsGoals.id));
        setGoalList(result);
      } catch (e) {
        console.error("Failed to fetch goals", e);
      }
    };
  
    useEffect(() => {
      if (user?.primaryEmailAddress?.emailAddress) {
        getBudgetList();
      }
    }, [user?.primaryEmailAddress?.emailAddress]);
    /**
     * Used to get all expenses belonging to users
     */
    const getAllExpenses=async()=>{
      const result=await db.select({
        id:Expenses.id,
        name:Expenses.name,
        amount:Expenses.amount,
        createdAt:Expenses.createdAt
      }).from(Budgets)
      .rightJoin(Expenses,eq(Budgets.id,Expenses.budgetId))
      .where(eq(Budgets.createdBy,user?.primaryEmailAddress.emailAddress))
      .orderBy(desc(Expenses.id));
      setExpenseslist(result);
      
    }

    const totalGoalSaved = goalList.reduce((acc, g) => acc + Number(g.savedAmount), 0);
    const topGoals = goalList.slice(0, 3);
    
  return (
    <div className='p-8'>
      <h2 className='font-bold text-3xl'>Hi, {user?.fullName}✌🏻 </h2>
      <p className='test-gray-500'>Here's What's happening with your money, Lets manage your expenses</p>
      <Cardinfo budgetList={budgetList} totalGoalSaved={totalGoalSaved}/>
      <div className='grid grid-cols-1 md:grid-cols-3 mt-6 gap-5'>
        <div className='md:col-span-2'>
          <BarChartDashboard
          budgetList={budgetList}
          />

        <ExpenseListTable
        expensesList={expensesList}
        refreshData={()=>getBudgetList()}/>

        </div>
        <div className='grid gap-5'>
          {/* Smart Goals Mini Section */}
          {topGoals.length > 0 && (
            <div className='bg-white rounded-2xl border-2 border-violet-100 p-4 shadow-sm'>
              <div className='flex items-center justify-between mb-3'>
                <h2 className='font-bold text-gray-700 flex items-center gap-2 text-sm'>
                  <Target className='w-4 h-4 text-violet-500' />
                  Smart Goals
                </h2>
                <Link href='/dashboard/goals' className='text-xs text-violet-600 hover:underline flex items-center gap-1'>
                  View All <ChevronRight className='w-3 h-3' />
                </Link>
              </div>
              <div className='space-y-3'>
                {topGoals.map((goal) => {
                  const progress = Math.min((Number(goal.savedAmount) / Number(goal.targetAmount)) * 100, 100);
                  return (
                    <Link key={goal.id} href={`/dashboard/goals/${goal.id}`}>
                      <div className='flex items-center gap-3 p-2 rounded-xl hover:bg-violet-50 transition-colors cursor-pointer'>
                        <span className='text-xl'>{goal.icon}</span>
                        <div className='flex-1 min-w-0'>
                          <p className='text-xs font-semibold text-gray-700 truncate'>{goal.name}</p>
                          <div className='w-full bg-gray-100 rounded-full h-1.5 mt-1'>
                            <div
                              className='bg-gradient-to-r from-violet-500 to-purple-500 h-1.5 rounded-full'
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>
                        <span className='text-xs font-bold text-violet-600 shrink-0'>{progress.toFixed(0)}%</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* No goals prompt */}
          {!loading && goalList.length === 0 && (
            <Link href='/dashboard/goals'>
              <div className='bg-gradient-to-br from-violet-50 to-purple-50 border-2 border-dashed border-violet-200 rounded-2xl p-5 text-center cursor-pointer hover:shadow-md transition-all'>
                <Sparkles className='text-violet-400 w-8 h-8 mx-auto mb-2' />
                <p className='text-sm font-semibold text-violet-700'>Set a Smart Goal</p>
                <p className='text-xs text-violet-400 mt-1'>Start saving for your dreams ✨</p>
              </div>
            </Link>
          )}

          <h2 className='font-bold text-lg'>Latest Budgets</h2>
          
          {budgetList.map((budget,index)=>(
            <BudgetItem budget={budget} key={index}/>
          ))}
        </div>
      </div>
    </div>
  )
} 

export default Dashboard