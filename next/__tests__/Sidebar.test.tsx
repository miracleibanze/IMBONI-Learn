import React from "react";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { store } from "@/redux/store";
import Sidebar from "@components/Sidebar";

describe("Sidebar Component", () => {
  it("renders the dashboard navigation shell", () => {
    render(
      <Provider store={store}>
        <Sidebar
          status="unauthenticated"
          handleToggleSidebar={() => undefined}
        />
      </Provider>
    );

    expect(document.querySelector("aside")).toBeInTheDocument();
    expect(screen.queryByText(/John Doe/i)).not.toBeInTheDocument();
  });

  it("shows loading navigation placeholders while signed out", () => {
    const { container } = render(
      <Provider store={store}>
        <Sidebar
          status="unauthenticated"
          handleToggleSidebar={() => undefined}
        />
      </Provider>
    );

    expect(container.querySelectorAll("main > div")).toHaveLength(5);
  });
});
