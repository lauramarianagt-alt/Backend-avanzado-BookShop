import { app } from './api';
import './infrastructure/shared/PriceReviewScheduler';

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
