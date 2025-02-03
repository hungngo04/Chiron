import * as React from "react";
import { MinimalButton, Spinner } from "@react-pdf-viewer/core";
import {
  Match,
  NextIcon,
  PreviousIcon,
  RenderSearchProps,
  SearchPlugin,
} from "@react-pdf-viewer/search";

// This is a search sidebar written for React hooks for an API call
enum SearchStatus {
  NotSearchedYet,
  Searching,
  FoundResults,
}

interface SearchSidebarProps {
  searchPluginInstance: SearchPlugin;
  apiEndpoint: string;
}

const SearchSidebar: React.FC<SearchSidebarProps> = ({
  searchPluginInstance,
  apiEndpoint,
}) => {
  const [searchStatus, setSearchStatus] = React.useState(
    SearchStatus.NotSearchedYet
  );
  const [matches, setMatches] = React.useState<Match[]>([]);
  const [keyword, setKeyword] = React.useState("");
  const searchRef = React.useRef<RenderSearchProps | null>(null);

  // Fetch the keyword from the API when apiEndpoint is called(?)
  // TODO: -> Introduce keyword state update in /chat api endpoint
  React.useEffect(() => {
    const fetchKeyword = async () => {
      try {
        const response = await fetch(apiEndpoint);
        const data = await response.json();
        if (data.keyword) {
          setKeyword(data.keyword);
        }
      } catch (error) {
        console.error("Error fetching keyword:", error);
      }
    };
    fetchKeyword();
  }, [apiEndpoint]);

  // Runs when keyword is updated (I think)
  React.useEffect(() => {
    if (keyword && searchRef.current) {
      setSearchStatus(SearchStatus.Searching);
      searchRef.current.setKeyword(keyword);
      searchRef.current.search().then((matches) => {
        setSearchStatus(SearchStatus.FoundResults);
        setMatches(matches);
      });
    }
  }, [keyword]);

  const renderMatchSample = (match: Match) => {
    const wordsBefore = match.pageText.substr(match.startIndex - 20, 20);
    let words = wordsBefore.split(" ");
    words.shift();
    const begin = words.length === 0 ? wordsBefore : words.join(" ");

    const wordsAfter = match.pageText.substr(match.endIndex, 60);
    words = wordsAfter.split(" ");
    words.pop();
    const end = words.length === 0 ? wordsAfter : words.join(" ");

    return (
      <div>
        {begin}
        <span style={{ backgroundColor: "rgb(0, 255, 42)" }}>
          {match.pageText.substring(match.startIndex, match.endIndex)}
        </span>
        {end}
      </div>
    );
  };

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
                {matches.length === 0 && "Not found"}
                {matches.length > 0 && (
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
                            <div>#{index + 1}</div>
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
                            onClick={() => jumpToMatch(index + 1)}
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
