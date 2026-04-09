// components/Tabs.tsx
import React, { useState } from 'react'
import type { Tab } from '../../../lib/types/Tabs'

type TabsProps = {
    tabs: Tab[]
    defaultIndex?: number
}

const Tabs: React.FC<TabsProps> = ({ tabs, defaultIndex = 0 }) => {
    const [activeIndex, setActiveIndex] = useState(defaultIndex)

    return (
        <div className="w-full">
            {/* Tab Headers */}
            <div className="flex border-b border-gray-300">
                {tabs.map((tab, index) => (
                    <button
                        key={index}
                        onClick={() => setActiveIndex(index)}
                        className={`px-4 py-2 -mb-px border-b-2 font-medium text-sm transition-all
              ${index === activeIndex
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="p-4">
                {tabs[activeIndex]?.content}
            </div>
        </div>
    )
}

export default Tabs
