
import { ThemeProvider } from "next-themes";
import ShiftCalendar from "../components/ShiftCalendar";

const Index = () => {
  return (
    <ThemeProvider defaultTheme="light" attribute="class">
      <ShiftCalendar />
    </ThemeProvider>
  );
};

export default Index;
