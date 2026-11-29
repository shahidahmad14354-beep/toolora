import AgeDateCalculator from '@/components/tools/calculators/processors/AgeDateCalculator';
import AverageUnitConverter from '@/components/tools/calculators/processors/AverageUnitConverter';
import BmiCalorieCalculator from '@/components/tools/calculators/processors/BmiCalorieCalculator';
import CompoundInterestCalculator from '@/components/tools/calculators/processors/CompoundInterestCalculator';
import LoanEmiCalculator from '@/components/tools/calculators/processors/LoanEmiCalculator';
import PercentageDiscountCalculator from '@/components/tools/calculators/processors/PercentageDiscountCalculator';
import SalaryHourlyCalculator from '@/components/tools/calculators/processors/SalaryHourlyCalculator';
import StudentTools from '@/components/tools/student/StudentTools';

export const toolRegistry: any = {
  'age-calculator': AgeDateCalculator,
  'age-date': AgeDateCalculator,
  'bmi-calculator': BmiCalorieCalculator,
  'bmi-calorie': BmiCalorieCalculator,
  'percentage-calculator': PercentageDiscountCalculator,
  'percentage-discount': PercentageDiscountCalculator,

  // Student Suite
  'student-tools': StudentTools,

  // Calculator & Finance processors
  'average-calculator': AverageUnitConverter,
  'unit-converter': AverageUnitConverter,
  'average-units': AverageUnitConverter,
  'loan-calculator': LoanEmiCalculator,
  'emi-calculator': LoanEmiCalculator,
  'loan-emi': LoanEmiCalculator,
  'discount-calculator': PercentageDiscountCalculator,
  'compound-interest': CompoundInterestCalculator,
  'salary-hourly': SalaryHourlyCalculator,
  'profit-calculator': CompoundInterestCalculator,
  'scientific-calculator': AverageUnitConverter,
};

export default toolRegistry;