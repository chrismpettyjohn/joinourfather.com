import { Cell, Avatar, ListSection } from '@ex-operato/design-kit';

import { useApp } from '../state';
import { DetailPage } from '../components/ui';

export default function LikedBy() {
  const names = useApp((s) => s.likedByNames);
  return (
    <DetailPage id="liked-by" title={`Liked by ${names.length}`}>
      <ListSection>
        {names.map((name) => (
          <Cell key={name} lead={<Avatar name={name} size={34} />} title={name} />
        ))}
      </ListSection>
    </DetailPage>
  );
}
