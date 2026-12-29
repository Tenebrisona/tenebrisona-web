import { useEffect, useState } from 'react'
import { PiChatsCircleFill, PiThumbsUpFill } from 'react-icons/pi'
import type { Dictionary } from '../i18n/en'
import { ISSUES_API, readApi } from '../lib/github-api'
import { readBoard } from '../lib/issues'
import type { Board, BoardItem } from '../lib/issues'

interface Props {
  texts: Dictionary['communityPage']
  initial: Board
  ideaUrl: string
  guideUrl: string
}

/** Ideas by votes and open tasks, from the issues of the app. */
export default function CommunityBoard({ texts, initial, ideaUrl, guideUrl }: Props) {
  const [board, setBoard] = useState(initial)

  useEffect(() => {
    let isGone = false
    void readApi(ISSUES_API).then((issues) => {
      if (!isGone && Array.isArray(issues)) setBoard(readBoard(issues))
    })
    return () => {
      isGone = true
    }
  }, [])

  // Two empty lists side by side only say it twice
  if (board.ideas.length + board.helpWanted.length === 0) {
    return (
      <div className="board-quiet">
        <p>{texts.ideasEmpty}</p>
        <p>{texts.helpEmpty}</p>
        <div className="actions"><a className="button" href={ideaUrl}>{texts.ideasAction}</a><a className="button" href={guideUrl}>{texts.helpAction}</a></div>
      </div>
    )
  }
  return (
    <div className="board">
      <section>
        <h3>{texts.ideasTitle}</h3>
        <List items={board.ideas} texts={texts} hasVotes />
        {board.ideas.length > 0
          ? <p className="quiet">{texts.voteHint}</p>
          : <Empty text={texts.ideasEmpty} action={texts.ideasAction} url={ideaUrl} />}
      </section>
      <section>
        <h3>{texts.helpTitle}</h3>
        <List items={board.helpWanted} texts={texts} />
        {board.helpWanted.length === 0 && <Empty text={texts.helpEmpty} action={texts.helpAction} url={guideUrl} />}
      </section>
    </div>
  )
}

function Empty({ text, action, url }: { text: string; action: string; url: string }) {
  return <div className="board-empty"><p>{text}</p><a className="button" href={url}>{action}</a></div>
}

function List({ items, texts, hasVotes = false }: { items: BoardItem[]; texts: Props['texts']; hasVotes?: boolean }) {
  if (items.length === 0) return null
  return (
    <ol className="board-list">
      {items.map(({ number, title, url, votes, comments, labels }) => (
        <li key={number}>
          {hasVotes && (
            <span className="votes" title={texts.votes.replace('{count}', String(votes))}>
              <PiThumbsUpFill aria-hidden /><span className="numeric" aria-label={texts.votes.replace('{count}', String(votes))}>{votes}</span>
            </span>
          )}
          <span>
            <a href={url}>{title}</a>
            <small>
              <PiChatsCircleFill aria-hidden /> {texts.comments.replace('{count}', String(comments))}
              {labels.map((label) => <span key={label} className="tag">{label}</span>)}
            </small>
          </span>
        </li>
      ))}
    </ol>
  )
}
