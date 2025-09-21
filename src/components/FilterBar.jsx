import React from 'react';
import { motion } from 'framer-motion';
import { Filter, SortAsc } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';

const FilterBar = ({ filters, onFilterChange }) => {
  const { t } = useLanguage();

  const categories = ['cheat', 'boost', 'wintrade'];
  const statuses = ['processing', 'banned', 'archived'];
  const sortOptions = ['newest', 'popularity'];

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-lg p-4 mb-6 border border-border"
    >
      <div className="flex flex-wrap gap-4 items-center">
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">{t('filterByCategory')}:</span>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant={filters.category === '' ? 'default' : 'outline'}
            size="sm"
            onClick={() => onFilterChange('category', '')}
          >
            All
          </Button>
          {categories.map((category) => (
            <Button
              key={category}
              variant={filters.category === category ? 'default' : 'outline'}
              size="sm"
              onClick={() => onFilterChange('category', category)}
              className={filters.category === category ? '' : `hover:${category === 'cheat' ? 'text-purple-600' : category === 'boost' ? 'text-blue-600' : 'text-green-600'}`}
            >
              {category === 'cheat' && '👾'} 
              {category === 'boost' && '🚀'} 
              {category === 'wintrade' && '🏰'} 
              {t(category)}
            </Button>
          ))}
        </div>

        <div className="flex items-center space-x-2 ml-auto">
          <SortAsc className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">{t('sortBy')}:</span>
          <select
            value={filters.sort}
            onChange={(e) => onFilterChange('sort', e.target.value)}
            className="bg-background border border-border rounded-md px-3 py-1 text-sm text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            {sortOptions.map((option) => (
              <option key={option} value={option}>
                {t(option)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mt-4">
        <span className="text-sm font-medium text-foreground">{t('filterByStatus')}:</span>
        <Button
          variant={filters.status === '' ? 'default' : 'outline'}
          size="sm"
          onClick={() => onFilterChange('status', '')}
        >
          All
        </Button>
        {statuses.map((status) => (
          <Button
            key={status}
            variant={filters.status === status ? 'default' : 'outline'}
            size="sm"
            onClick={() => onFilterChange('status', status)}
            className={`${status === 'banned' ? 'hover:bg-red-600 hover:text-white' : 
                       status === 'processing' ? 'hover:bg-yellow-500 hover:text-black' : 
                       'hover:bg-gray-500 hover:text-white'}`}
          >
            {t(status)}
          </Button>
        ))}
      </div>
    </motion.div>
  );
};

export default FilterBar;