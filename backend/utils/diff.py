"""Diff utility for code comparison"""
def get_change_summary(old: str, new: str):
    old_lines = old.split('\n')
    new_lines = new.split('\n')
    return {
        "additions": len([l for l in new_lines if l not in old_lines]),
        "deletions": len([l for l in old_lines if l not in new_lines]),
        "total_changes": abs(len(new_lines) - len(old_lines))
    }
