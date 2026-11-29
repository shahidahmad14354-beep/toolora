import AgeDateCalculator from '@/components/tools/calculators/processors/AgeDateCalculator';
import AverageUnitConverter from '@/components/tools/calculators/processors/AverageUnitConverter';
import BmiCalorieCalculator from '@/components/tools/calculators/processors/BmiCalorieCalculator';
import CompoundInterestCalculator from '@/components/tools/calculators/processors/CompoundInterestCalculator';
import LoanEmiCalculator from '@/components/tools/calculators/processors/LoanEmiCalculator';
import PercentageDiscountCalculator from '@/components/tools/calculators/processors/PercentageDiscountCalculator';
import SalaryHourlyCalculator from '@/components/tools/calculators/processors/SalaryHourlyCalculator';
import StudentTools from '@/components/tools/student/StudentTools';

export const toolRegistry = {
  'age-date': AgeDateCalculator,
  'age-calculator': AgeDateCalculator,
  'average-units': AverageUnitConverter,
  'average-calculator': AverageUnitConverter,
  'unit-converter': AverageUnitConverter,
  'bmi-calorie': BmiCalorieCalculator,
  'bmi-calculator': BmiCalorieCalculator,
  'compound-interest': CompoundInterestCalculator,
  'loan-emi': LoanEmiCalculator,
  'loan-calculator': LoanEmiCalculator,
  'emi-calculator': LoanEmiCalculator,
  'percentage-discount': PercentageDiscountCalculator,
  'percentage-calculator': PercentageDiscountCalculator,
  'discount-calculator': PercentageDiscountCalculator,
  'salary-hourly': SalaryHourlyCalculator,
  'student-tools': StudentTools,
};

export default toolRegistry;