import * as React from "react";
import { MinimalButton, Spinner } from "@react-pdf-viewer/core";
import {
  Match,
  NextIcon,
  PreviousIcon,
  RenderSearchProps,
  SearchPlugin,
} from "@react-pdf-viewer/search";

enum SearchStatus {
  NotSearchedYet,
  Searching,
  FoundResults,
}

interface SearchSidebarProps {
  searchPluginInstance: SearchPlugin;
  toolResultsContent: string[] | null;
}

const SearchSidebar: React.FC<SearchSidebarProps> = ({
  searchPluginInstance,
  toolResultsContent,
}) => {
  const [searchStatus, setSearchStatus] = React.useState(
    SearchStatus.NotSearchedYet
  );
  const [matches, setMatches] = React.useState<Match[]>([]);
  const [keyword, setKeyword] = React.useState("");
  const searchRef = React.useRef<RenderSearchProps | null>(null);

  // REACT HOOKS (useEffect) ========================================
  // Automatically update keyword and trigger search when toolResultsContent updates
  React.useEffect(() => {
    if (toolResultsContent && searchRef.current) {
      console.log("Updating search keyword:", toolResultsContent);
      searchRef.current.setKeyword(toolResultsContent[0]);
      setKeyword(toolResultsContent[0]);
    }
  }, [toolResultsContent]);

  // Automatically search when the keyword updates
  React.useEffect(() => {
    if (keyword && searchRef.current) {
      console.log("Starting search for:", keyword);
      setSearchStatus(SearchStatus.Searching);

      searchRef.current.search().then((matches) => {
        console.log(`Found ${matches.length} results for "${keyword}"`);
        setSearchStatus(SearchStatus.FoundResults);
        setMatches(matches);
      });
    }
  }, [keyword]);

  // Automatically update keyword and trigger search when toolResultsContent updates
  // React.useEffect(() => {
  //   if (searchStatus && toolResultsContent) {
  //     console.log("Highlighting the rest of", toolResultsContent.slice(1));
  //     searchPluginInstance.highlight(toolResultsContent.slice(1));
  //   }
  // }, [searchStatus]);

  // Process search result
  const renderMatchSample = (match: Match) => {
    const wordsAfter = match.pageText
      .substring(match.endIndex, match.endIndex + 60)
      .split(" ");
    wordsAfter.pop();
    const end =
      wordsAfter.length === 0
        ? match.pageText.substring(match.endIndex, match.endIndex + 60)
        : wordsAfter.join(" ");

    return (
      <div>
        <span style={{ backgroundColor: "rgb(0, 255, 42)" }}>
          {match.pageText.substring(match.startIndex, match.endIndex)}
        </span>
        {end}
      </div>
    );
  };

  // Fix jump to match
  return (
    <searchPluginInstance.Search>
      {(renderSearchProps: RenderSearchProps) => {
        searchRef.current = renderSearchProps;
        const {
          currentMatch,
          jumpToMatch,
          jumpToNextMatch,
          jumpToPreviousMatch,
        } = renderSearchProps;

        return (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              height: "100%",
              overflow: "hidden",
              width: "100%",
            }}
          >
            {searchStatus === SearchStatus.Searching && (
              <Spinner size="1.5rem" />
            )}
            {searchStatus === SearchStatus.FoundResults && (
              <>
                {matches.length === 0 ? (
                  "Not found"
                ) : (
                  <>
                    <div
                      style={{
                        alignItems: "center",
                        display: "flex",
                        padding: ".5rem",
                      }}
                    >
                      <div
                        style={{
                          color: "rgba(0, 0, 0, .5)",
                          fontSize: ".8rem",
                          marginRight: ".5rem",
                        }}
                      >
                        Found {matches.length} results
                      </div>
                      <div style={{ marginLeft: "auto", marginRight: ".5rem" }}>
                        <MinimalButton onClick={jumpToPreviousMatch}>
                          <PreviousIcon />
                        </MinimalButton>
                      </div>
                      <MinimalButton onClick={jumpToNextMatch}>
                        <NextIcon />
                      </MinimalButton>
                    </div>
                    <div
                      style={{
                        borderTop: "1px solid rgba(0, 0, 0, .2)",
                        flex: 1,
                        overflow: "auto",
                        padding: ".5rem 1rem",
                      }}
                    >
                      {matches.map((match, index) => (
                        <div key={index} style={{ margin: "1rem 0" }}>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              marginBottom: ".5rem",
                            }}
                          >
                            <div>Here is the related information!</div>
                            <div
                              style={{
                                color: "rgba(0, 0, 0, .5)",
                                fontSize: ".8rem",
                                textAlign: "right",
                              }}
                            >
                              Page {match.pageIndex + 1}
                            </div>
                          </div>
                          <div
                            style={{
                              backgroundColor:
                                currentMatch === index + 1
                                  ? "rgba(0, 0, 0, .1)"
                                  : "",
                              border: "1px solid rgba(0, 0, 0, .2)",
                              borderRadius: ".25rem",
                              cursor: "pointer",
                              overflowWrap: "break-word",
                              padding: ".5rem",
                            }}
                            onClick={() => {
                              jumpToMatch(index + 1);
                            }}
                          >
                            {renderMatchSample(match)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        );
      }}
    </searchPluginInstance.Search>
  );
};

export default SearchSidebar;
