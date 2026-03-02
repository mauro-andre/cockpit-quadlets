import React, { useState, useCallback } from "react";
import { Page, PageSection, Masthead, MastheadContent, MastheadMain, MastheadBrand } from "@patternfly/react-core";
import { QuadletListPage } from "./pages/QuadletListPage";
import { QuadletNewPage } from "./pages/QuadletNewPage";
import { QuadletEditPage } from "./pages/QuadletEditPage";

export type PageState =
    | { view: "list" }
    | { view: "new" }
    | { view: "edit"; name: string };

export function App() {
    const [page, setPage] = useState<PageState>({ view: "list" });

    const navigate = useCallback((p: PageState) => setPage(p), []);

    const header = (
        <Masthead>
            <MastheadMain>
                <MastheadBrand>Quadlets</MastheadBrand>
            </MastheadMain>
        </Masthead>
    );

    let content: React.ReactNode;
    switch (page.view) {
        case "list":
            content = <QuadletListPage navigate={navigate} />;
            break;
        case "new":
            content = <QuadletNewPage navigate={navigate} />;
            break;
        case "edit":
            content = <QuadletEditPage name={page.name} navigate={navigate} />;
            break;
    }

    return (
        <Page masthead={header}>
            <PageSection>{content}</PageSection>
        </Page>
    );
}
