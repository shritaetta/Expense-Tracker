import { PiggyBank, ReceiptText, WalletIcon, Target } from 'lucide-react'
import React, { useEffect, useState } from 'react'

function Cardinfo({budgetList, totalGoalSaved = 0}) {
    const [totalBudget,setTotalBudget]=useState(0);
    const [totalSpend,setTotalSpend]=useState(0);

    useEffect(()=>{
        calculateCardInfo();
    },[budgetList])

    const calculateCardInfo=()=>{
        let totalBudget_=0;
        let totalSpend_=0;
        budgetList.forEach(element => {
            totalBudget_=totalBudget_+Number(element.amount)
            totalSpend_=totalSpend_+element.totalSpend
        });

        setTotalBudget(totalBudget_);
        setTotalSpend(totalSpend_);
    }
  return (
    <div>
    {budgetList?.length>0?
    <div className='mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5'>
        <div className='p-7 border rounded-lg flex items-center justify-between'>
            <div>
            <h2 className='text-sm'>Total Budget</h2>
            <h2 className='font-bold text-2xl'>₹{totalBudget}</h2>
            </div>
            <PiggyBank className='bg-blue-100 p-3 h-12 w-12 rounded-full'/>
        </div>
        <div className='p-7 border rounded-lg flex items-center justify-between'>
            <div>
            <h2 className='text-sm'>Total Spend</h2>
            <h2 className='font-bold text-2xl'>₹{totalSpend}</h2>
            </div>
            <ReceiptText className='bg-blue-100 p-3 h-12 w-12 rounded-full'/>
        </div>
        <div className='p-7 border rounded-lg flex items-center justify-between'>
            <div>
            <h2 className='text-sm'>No of Budgets</h2>
            <h2 className='font-bold text-2xl'>{budgetList?.length}</h2>
            </div>
            <WalletIcon className='bg-blue-100 p-3 h-12 w-12 rounded-full'/>
        </div>
        <div className='p-7 border rounded-lg flex items-center justify-between bg-gradient-to-br from-violet-50 to-purple-50 border-violet-200'>
            <div>
            <h2 className='text-sm text-violet-600 font-medium'>Total Saved 🎯</h2>
            <h2 className='font-bold text-2xl text-violet-700'>₹{totalGoalSaved.toLocaleString()}</h2>
            <h2 className='text-xs text-violet-400'>Smart Goals</h2>
            </div>
            <Target className='bg-violet-100 text-violet-600 p-3 h-12 w-12 rounded-full'/>
        </div>
    </div>
    :
    <div className='mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5'>
        {[1, 2, 3, 4].map((item, index) => (
  <div
    key={index}
    className='h-[110px] w-full bg-slate-200 animate-pulse rounded-lg'
  ></div>
))}

    </div>
    }
    </div>
  )
}

export default Cardinfo